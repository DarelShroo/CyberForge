import { Injectable, Logger } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { badRequest } from '../common/errors.js';
import type { Principal, RequestMeta } from '../common/request.js';
import { PrismaService } from '../database/prisma.service.js';
import { LabEnvironmentService } from '../laboratories/lab-environment.service.js';
import { buildOverview } from './overview.js';
import { ProgressRepository } from './progress.repository.js';

export type ResetScope = 'lab' | 'subject' | 'all';

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly progress: ProgressRepository,
    private readonly environment: LabEnvironmentService,
    private readonly audit: AuditService,
  ) {}

  async overview(user: Principal) {
    await this.environment.sync(user.userId);
    const [catalog, doc] = await Promise.all([this.catalog.current(), this.progress.read(user.userId)]);
    return buildOverview(doc, catalog, user);
  }

  /** Borra solo progreso del propio usuario; el contenido y la cuenta no se tocan. */
  async reset({ userId }: Principal, scope: ResetScope, id: string | undefined, meta: RequestMeta) {
    const { labs } = await this.catalog.current();
    let labIds = labs.map((l) => l.id);
    if (scope !== 'all') {
      if (!id) throw badRequest('Indica qué quieres reiniciar en "id".');
      if (scope === 'lab') labIds = [(await this.catalog.lab(id)).summary.id];
      else labIds = labs.filter((l) => l.subjectId === id).map((l) => l.id);
      if (scope === 'subject') await this.catalog.subject(id);
    }
    await this.prisma.$transaction(async (tx) => {
      if (scope === 'lab') await this.progress.resetLab(tx, userId, id!);
      else if (scope === 'subject') await this.progress.resetSubject(tx, userId, id!, labIds);
      else await this.progress.resetAll(tx, userId);
      await this.audit.recordIn(tx, {
        action: 'progress.reset',
        actorId: userId,
        meta,
        metadata: { scope, id: id ?? null },
      });
    });
    return { ok: true, scope, id: id ?? null, environmentRestored: await this.releaseMachine(userId, labIds) };
  }

  /** Si la máquina del usuario tiene cargado uno de estos laboratorios, se destruye: empezará con otra. */
  private async releaseMachine(userId: string, labIds: string[]): Promise<boolean> {
    const env = await this.environment.status(userId);
    if (!env.online || !env.loadedLab || !labIds.includes(env.loadedLab)) return false;
    try {
      await this.environment.destroy(userId);
      return true;
    } catch (err) {
      // El progreso ya se ha borrado; la máquina caducará sola por inactividad.
      this.logger.warn({ err }, 'No se pudo destruir la máquina tras reiniciar el progreso');
      return false;
    }
  }
}
