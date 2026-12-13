import { Injectable, Logger } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import type { LabContent } from '../catalog/catalog.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { activityKey } from '../catalog/content-bundle.js';
import { AppError, conflict, notFound } from '../common/errors.js';
import type { RequestMeta } from '../common/request.js';
import { ProgressRepository } from '../progress/progress.repository.js';
import { labStatus } from '../progress/summary.js';
import type { CheckOutcome, LabAgent } from './lab-clients.js';
import { LabEnvironmentService, labKey } from './lab-environment.service.js';

/**
 * Laboratorios del alumno. Ninguna orden suya se ejecuta aquí: todo va al
 * agente de SU máquina, que se localiza siempre a partir de la sesión.
 */
@Injectable()
export class LaboratoriesService {
  private readonly logger = new Logger(LaboratoriesService.name);

  constructor(
    private readonly catalog: CatalogService,
    private readonly progress: ProgressRepository,
    private readonly environment: LabEnvironmentService,
    private readonly audit: AuditService,
  ) {}

  async status(userId: string) {
    return this.environment.view(await this.environment.sync(userId));
  }

  async list(userId: string) {
    await this.environment.sync(userId);
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(userId)]);
    return catalog.labs.map((l) => ({ ...l, progress: labStatus(doc, l.id, l.activityCount) }));
  }

  async detail(userId: string, labId: string) {
    const lab = await this.catalog.lab(labId);
    const env = await this.environment.sync(userId);
    return {
      ...lab.summary,
      environment: lab.environment,
      scenarioHtml: lab.scenarioHtml,
      conclusionHtml: lab.conclusionHtml,
      suggestedCommands: lab.suggestedCommands,
      // El nombre del script de comprobación no sale del servidor.
      activities: lab.activities.map((a) => ({
        id: a.id,
        title: a.title,
        descriptionHtml: a.descriptionHtml,
        hints: a.hints,
        suggestedCommands: a.suggestedCommands,
      })),
      environmentStatus: this.environment.view(env, labId),
      progress: await this.labProgress(userId, lab),
    };
  }

  /** Cada inicio o reinicio crea una máquina nueva, solo para este usuario. */
  async prepare(userId: string, labId: string, isReset: boolean, meta: RequestMeta) {
    const lab = await this.catalog.lab(labId);
    // «machine» es la clave que aparece en los registros de lab-runner: permite saber de quién era una máquina.
    await this.audit.record({
      action: 'lab.start',
      actorId: userId,
      target: { type: 'lab', id: labId },
      meta,
      metadata: { machine: labKey(userId), reset: isReset },
    });
    const result = await this.environment.prepare(userId, labId);
    if (!result.ok) {
      this.logger.error({ labId, output: result.output?.slice(0, 4_000) }, 'La preparación del laboratorio ha fallado');
      throw new AppError(
        502,
        'LAB_SETUP_FAILED',
        'No se pudo preparar el escenario del laboratorio. Vuelve a intentarlo en unos segundos.',
      );
    }
    await this.progress.startLab(userId, labId, result.session, isReset);
    const env = await this.environment.sync(userId);
    return { environmentStatus: this.environment.view(env, labId), progress: await this.labProgress(userId, lab) };
  }

  async exec(userId: string, labId: string, command: string) {
    const { agent } = await this.requireReady(userId, labId);
    return agent.exec(command);
  }

  async check(userId: string, labId: string, activityId: string) {
    const lab = await this.catalog.lab(labId);
    const activity = lab.activities.find((a) => a.id === activityId);
    if (!activity) throw notFound('Actividad no encontrada.');
    const { agent, session } = await this.requireReady(userId, labId);
    const result = await this.runCheck(agent, userId, labId, activity, session);
    return { activityId, ...result, progress: await this.labProgress(userId, lab) };
  }

  /**
   * Evaluación final: se vuelven a verificar todas las actividades contra la
   * máquina real, ahora. Solo se completa si pasan todas a la vez.
   */
  async finish(userId: string, labId: string) {
    const lab = await this.catalog.lab(labId);
    const { agent, session } = await this.requireReady(userId, labId);
    const results = [];
    for (const activity of lab.activities) {
      const { passed, message } = await this.runCheck(agent, userId, labId, activity, session);
      results.push({ activityId: activity.id, title: activity.title, passed, message });
    }
    const passedCount = results.filter((r) => r.passed).length;
    const outcome = {
      score: Math.round((passedCount / results.length) * 100),
      passed: passedCount === results.length,
      passedCount,
      total: results.length,
    };
    await this.progress.recordLabAttempt(userId, labId, {
      ...outcome,
      results: results.map((r) => ({ ...r, activityId: activityKey(labId, r.activityId) })),
    });
    return { ...outcome, results, progress: await this.labProgress(userId, lab) };
  }

  // -------------------------------------------------------------- terminal

  async openTerminal(userId: string, labId: string, cols: number, rows: number) {
    const { agent } = await this.requireReady(userId, labId);
    const { id } = await agent.openTerminal(cols, rows);
    return { id };
  }

  /** La terminal vive en la máquina del usuario: sin máquina propia no hay terminal que tocar. */
  async terminal(userId: string): Promise<LabAgent> {
    const agent = await this.environment.agentFor(userId);
    if (!agent) throw notFound('La terminal ya no existe: tu máquina de laboratorio se ha cerrado.');
    return agent;
  }

  // --------------------------------------------------------------- privado

  private async runCheck(
    agent: LabAgent,
    userId: string,
    labId: string,
    activity: { id: string; check: string },
    session: string,
  ): Promise<CheckOutcome> {
    const result = await agent.check(labId, activity.check);
    await this.progress.recordCheck(userId, labId, activityKey(labId, activity.id), result, session);
    return result;
  }

  private async requireReady(userId: string, labId: string): Promise<{ agent: LabAgent; session: string }> {
    await this.catalog.lab(labId);
    const env = await this.environment.sync(userId);
    if (!this.environment.isReady(env, labId)) {
      throw conflict(
        'Tu máquina no tiene preparado este laboratorio. Pulsa "Iniciar laboratorio" para crear una desde su estado inicial.',
      );
    }
    const agent = await this.environment.agentFor(userId);
    if (!agent) throw conflict('Tu máquina de laboratorio se ha cerrado. Pulsa "Iniciar laboratorio" para crear otra.');
    return { agent, session: env.session! };
  }

  private async labProgress(userId: string, lab: LabContent) {
    const doc = await this.progress.read(userId);
    return {
      ...labStatus(doc, lab.summary.id, lab.summary.activityCount),
      checks: doc.labs[lab.summary.id]?.checks ?? {},
    };
  }
}
