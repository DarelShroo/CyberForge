import { Injectable, Logger } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import type { LabActivityContent, LabContent } from '../catalog/catalog.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { activityKey } from '../catalog/content-bundle.js';
import { publicQuestion } from '../catalog/question-view.js';
import { AppError, badRequest, conflict, notFound } from '../common/errors.js';
import type { RequestMeta } from '../common/request.js';
import { ProgressRepository } from '../progress/progress.repository.js';
import { labStatus } from '../progress/summary.js';
import {
  assessEvidence,
  CODE_PLACEHOLDER,
  evidenceCode,
  isExternalSession,
  MAX_FIELD_LENGTH,
  newExternalSession,
} from './evidence.js';
import type { CheckOutcome, LabAgent } from './lab-clients.js';
import { type EnvironmentState, LabEnvironmentService, labKey } from './lab-environment.service.js';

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
    const progress = await this.labProgress(userId, lab);
    const session = lab.summary.external ? await this.externalSession(userId, labId) : null;
    // Hasta que se inicia no hay código: se ve el hueco, no uno que luego no valdría.
    const withCode = (s: string) => (session ? s.replaceAll(CODE_PLACEHOLDER, evidenceCode(session)) : s);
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
        descriptionHtml: withCode(a.descriptionHtml),
        hints: a.hints,
        suggestedCommands: a.suggestedCommands.map(withCode),
        // Las reglas y las respuestas tampoco: campo a campo.
        evidence: a.evidence && {
          fields: a.evidence.fields.map(({ id, label, help, placeholder, optional, code }) => ({
            id,
            label,
            help: help && withCode(help),
            placeholder,
            optional: Boolean(optional),
            code: Boolean(code),
          })),
          questions: (a.evidence.questions ?? []).map(publicQuestion),
        },
      })),
      evidenceCode: session && evidenceCode(session),
      maxEvidenceLength: MAX_FIELD_LENGTH,
      environmentStatus: this.statusView(lab, env, session),
      progress,
    };
  }

  /** Cada inicio o reinicio crea una máquina nueva, solo para este usuario. */
  async prepare(userId: string, labId: string, isReset: boolean, meta: RequestMeta) {
    const lab = await this.catalog.lab(labId);
    if (lab.summary.external) return this.prepareExternal(userId, lab, isReset, meta);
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
    if (lab.summary.external) throw badRequest('Esta actividad se verifica con las evidencias que entregas.');
    const { agent, session } = await this.requireReady(userId, labId);
    const result = await this.runCheck(agent, userId, labId, activity, session);
    return { activityId, ...result, progress: await this.labProgress(userId, lab) };
  }

  /**
   * Práctica hecha en el equipo del alumno: se evalúa lo que entrega. El texto
   * no se guarda; quedan el resultado y los datos que necesitan otras fases.
   */
  async submitEvidence(
    userId: string,
    labId: string,
    activityId: string,
    submission: { fields: Record<string, unknown>; answers: Record<string, unknown> },
  ) {
    const lab = await this.catalog.lab(labId);
    const index = lab.activities.findIndex((a) => a.id === activityId);
    const activity = lab.activities[index];
    if (!activity) throw notFound('Actividad no encontrada.');
    if (!activity.evidence) throw badRequest('Esta actividad se comprueba en la máquina del laboratorio.');
    for (const f of activity.evidence.fields) {
      const text = submission.fields[f.id];
      if (typeof text === 'string' && text.length > MAX_FIELD_LENGTH)
        throw badRequest(`«${f.label}» supera ${MAX_FIELD_LENGTH} caracteres: entrega solo la parte que se pide.`);
    }
    const session = await this.requireExternal(userId, labId);
    const checks = (await this.progress.read(userId)).labs[labId]?.checks ?? {};
    const earlier = lab.activities.slice(0, index);
    const pending = earlier.find((a) => !checks[a.id]?.passed);
    if (pending) throw conflict(`Antes tienes que superar «${pending.title}».`);

    const result = assessEvidence(activity.evidence, submission, {
      code: evidenceCode(session),
      facts: Object.assign({}, ...earlier.map((a) => checks[a.id]?.facts ?? {})) as Record<string, string>,
    });
    const previous = checks[activityId]?.facts ?? {};
    const changed = Object.entries(previous).some(([k, v]) => result.facts[k] !== v);
    await this.progress.recordCheck(
      userId,
      labId,
      activityKey(labId, activityId),
      { ...result, facts: result.passed ? result.facts : {} },
      session,
      // Otra IP (o versión…) en esta fase deja sin base las siguientes.
      changed ? lab.activities.slice(index + 1).map((a) => activityKey(labId, a.id)) : [],
    );
    const { facts: _facts, ...view } = result;
    return { activityId, ...view, progress: await this.labProgress(userId, lab) };
  }

  /**
   * Evaluación final: se vuelven a verificar todas las actividades contra la
   * máquina real, ahora. Solo se completa si pasan todas a la vez.
   */
  async finish(userId: string, labId: string) {
    const lab = await this.catalog.lab(labId);
    const results = lab.summary.external
      ? await this.externalResults(userId, lab)
      : await this.machineResults(userId, lab);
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

  private async machineResults(userId: string, lab: LabContent) {
    const labId = lab.summary.id;
    const { agent, session } = await this.requireReady(userId, labId);
    const results = [];
    for (const activity of lab.activities) {
      const { passed, message } = await this.runCheck(agent, userId, labId, activity, session);
      results.push({ activityId: activity.id, title: activity.title, passed, message });
    }
    return results;
  }

  /** Aquí no hay máquina que volver a mirar: cuentan las evidencias ya evaluadas de esta sesión. */
  private async externalResults(userId: string, lab: LabContent) {
    await this.requireExternal(userId, lab.summary.id);
    const checks = (await this.progress.read(userId)).labs[lab.summary.id]?.checks ?? {};
    return lab.activities.map((a) => ({
      activityId: a.id,
      title: a.title,
      passed: checks[a.id]?.passed ?? false,
      message: checks[a.id]?.message ?? 'Sin evidencias.',
    }));
  }

  private async prepareExternal(userId: string, lab: LabContent, isReset: boolean, meta: RequestMeta) {
    const labId = lab.summary.id;
    await this.audit.record({
      action: 'lab.start',
      actorId: userId,
      target: { type: 'lab', id: labId },
      meta,
      metadata: { external: true, reset: isReset },
    });
    const session = newExternalSession();
    await this.progress.startLab(userId, labId, session, isReset);
    return {
      environmentStatus: this.statusView(lab, await this.environment.sync(userId), session),
      progress: await this.labProgress(userId, lab),
    };
  }

  private async externalSession(userId: string, labId: string): Promise<string | null> {
    const session = (await this.progress.read(userId)).labs[labId]?.session;
    return session && isExternalSession(session) ? session : null;
  }

  private async requireExternal(userId: string, labId: string): Promise<string> {
    const session = await this.externalSession(userId, labId);
    if (!session) throw conflict('Pulsa "Empezar la práctica" para obtener tu código antes de entregar evidencias.');
    return session;
  }

  /** Una práctica externa está «lista» en cuanto se empieza: no depende de ninguna máquina de aquí. */
  private statusView(lab: LabContent, env: EnvironmentState, session: string | null) {
    const view = this.environment.view(env, lab.summary.id);
    return lab.summary.external ? { ...view, online: true, ready: session !== null } : view;
  }

  private async runCheck(
    agent: LabAgent,
    userId: string,
    labId: string,
    activity: Pick<LabActivityContent, 'id' | 'check'>,
    session: string,
  ): Promise<CheckOutcome> {
    const result = await agent.check(labId, activity.check!);
    await this.progress.recordCheck(userId, labId, activityKey(labId, activity.id), result, session);
    return result;
  }

  private async requireReady(userId: string, labId: string): Promise<{ agent: LabAgent; session: string }> {
    const lab = await this.catalog.lab(labId);
    if (lab.summary.external) throw badRequest('Esta práctica se hace en tu equipo: aquí no tiene máquina.');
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
