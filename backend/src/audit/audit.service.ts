import { Injectable, Logger } from '@nestjs/common';
import { CounterService } from '../cache/counter.service.js';
import type { RequestMeta } from '../common/request.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';

export type AuditAction =
  | 'auth.register'
  | 'auth.login'
  | 'auth.logout'
  | 'auth.lockout'
  | 'auth.password_change'
  | 'auth.password_reset_request'
  | 'auth.password_reset'
  | 'auth.email_change_request'
  | 'auth.email_verified'
  | 'auth.session_revoke'
  | 'auth.sessions_revoke_all'
  | 'auth.csrf'
  | 'access.denied'
  | 'access.throttled'
  | 'lab.start'
  | 'progress.reset'
  | 'user.create'
  | 'user.update'
  | 'user.role_change'
  | 'user.status_change'
  | 'user.delete'
  | 'user.restore'
  | 'user.sessions_revoke'
  | 'user.reset_link'
  | 'content.sync_request'
  | 'jobs.retry'
  | 'legacy.claim';

export interface AuditEntry {
  action: AuditAction;
  outcome?: 'success' | 'failure' | 'denied';
  actorId?: string | null;
  target?: { type: string; id: string };
  meta?: RequestMeta;
  /** Detalle del evento. Nunca contraseñas, tokens ni cookies. */
  metadata?: Prisma.InputJsonObject;
}

const DENIED_WINDOW_MS = 15 * 60_000;

/** 1, 10, 100, 1000… */
const isMilestone = (n: number) => /^10*$/.test(String(n));

const toRow = (e: AuditEntry) => ({
  action: e.action,
  outcome: e.outcome ?? 'success',
  actorId: e.actorId ?? null,
  targetType: e.target?.type,
  targetId: e.target?.id.slice(0, 200),
  requestId: e.meta?.requestId?.slice(0, 64),
  ip: e.meta?.ip,
  userAgent: e.meta?.userAgent,
  metadata: e.metadata ?? {},
});

@Injectable()
export class AuditService {
  private readonly logger = new Logger('Audit');

  constructor(
    private readonly prisma: PrismaService,
    private readonly counters: CounterService,
  ) {}

  /**
   * Anota un evento que ya ha ocurrido (o se ha denegado). Si la base de datos
   * falla no se rompe la petición: queda constancia en el registro.
   */
  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditEvent.create({ data: toRow(entry) });
    } catch (err) {
      this.logger.error({ err, audit: toRow(entry) }, 'No se pudo guardar el evento de auditoría');
    }
  }

  /**
   * Anota un rechazo solo en los hitos 1, 10, 100, 1000… de cada ventana (fija, de 15 minutos) por actor
   * (o IP, sin sesión) y motivo, con el número en `metadata.count`. Así se conoce la escala del abuso sin
   * que anotar cada rechazo sirva para llenar la tabla: las filas crecen con el logaritmo de los intentos.
   * `reason` es un valor fijo (permiso o motivo de CSRF).
   */
  async recordDenied(entry: AuditEntry & { reason: string }): Promise<void> {
    const who = entry.actorId ? `actor:${entry.actorId}` : `ip:${entry.meta?.ip ?? 'unknown'}`;
    const { count } = await this.counters.hit(`denied:${entry.action}:${who}:${entry.reason}`, DENIED_WINDOW_MS);
    if (isMilestone(count)) await this.record({ ...entry, metadata: { ...entry.metadata, count } });
  }

  /** Anota dentro de una transacción: el cambio y su rastro se guardan juntos o ninguno. */
  async recordIn(db: Db, entry: AuditEntry): Promise<void> {
    await db.auditEvent.create({ data: toRow(entry) });
  }
}
