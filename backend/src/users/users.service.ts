import { Injectable } from '@nestjs/common';
import { type AuditAction, AuditService } from '../audit/audit.service.js';
import { OneTimeTokenService } from '../auth/one-time-token.service.js';
import { PasswordService } from '../auth/password.service.js';
import { SessionService } from '../auth/session.service.js';
import { randomToken } from '../common/crypto.js';
import { badRequest, conflict, forbidden, notFound } from '../common/errors.js';
import { pageArgs, type PageQuery, toPage } from '../common/pagination.js';
import type { RequestMeta } from '../common/request.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma, type Role, type User, type UserStatus } from '../generated/prisma/client.js';

/** Quién hace el cambio: un administrador desde la API, o la línea de órdenes (sin usuario). */
export interface Actor {
  userId: string | null;
  meta?: RequestMeta;
}

const LAST_ADMIN = 'Es el único administrador activo: nombra antes a otro.';

const USER_VIEW = {
  id: true,
  username: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  lastLoginAt: true,
  deletedAt: true,
  profile: { select: { displayName: true } },
} as const satisfies Prisma.UserSelect;
type UserRow = Prisma.UserGetPayload<{ select: typeof USER_VIEW }>;
const toView = ({ profile, ...u }: UserRow) => ({ ...u, name: profile?.displayName ?? u.username });

/** Gestión de cuentas por parte de administradores. */
@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sessions: SessionService,
    private readonly passwords: PasswordService,
    private readonly tokens: OneTimeTokenService,
  ) {}

  async list(q: PageQuery & { search?: string; role?: Role; status?: UserStatus; deleted?: boolean }) {
    // % y _ son comodines de LIKE y Prisma no los escapa.
    const text = q.search?.replace(/[\\%_]/g, '\\$&');
    const contains = text ? { contains: text, mode: 'insensitive' as const } : undefined;
    const where: Prisma.UserWhereInput = {
      role: q.role,
      status: q.status,
      deletedAt: q.deleted ? { not: null } : null,
      OR: contains && [{ username: contains }, { email: contains }, { profile: { displayName: contains } }],
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: USER_VIEW,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        ...pageArgs(q),
      }),
      this.prisma.user.count({ where }),
    ]);
    return toPage(rows.map(toView), total, q);
  }

  async get(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: USER_VIEW });
    if (!user) throw notFound('Usuario no encontrado.');
    return toView(user);
  }

  async findByUsername(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() },
      select: USER_VIEW,
    });
    if (!user) throw notFound('Usuario no encontrado.');
    return toView(user);
  }

  /** Sin `password`, la cuenta nace con una que nadie conoce y un enlace para elegirla. */
  async create(actor: Actor, data: { username: string; name?: string; role: Role; password?: string }) {
    if (data.password) this.passwords.assertAcceptable(data.password, data.username);
    const passwordHash = await this.passwords.hash(data.password ?? randomToken());
    try {
      return await this.prisma.$transaction(async (tx) => {
        await this.lockAdmins(tx, actor, null);
        const user = await tx.user.create({
          data: {
            username: data.username,
            role: data.role,
            passwordHash,
            profile: { create: { displayName: data.name || data.username } },
          },
          select: USER_VIEW,
        });
        await this.record(tx, actor, 'user.create', user.id, { role: data.role });
        return {
          user: toView(user),
          resetLink: data.password ? null : await this.tokens.issuePasswordReset(user.id, tx),
        };
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
        throw conflict('Ese nombre de usuario ya existe.');
      throw err;
    }
  }

  async update(actor: Actor, id: string, change: { role?: Role; status?: UserStatus }) {
    if (change.role === undefined && change.status === undefined) throw badRequest('Indica "role" o "status".');
    const userId = await this.prisma.$transaction(async (tx) => {
      const { user, otherAdmins } = await this.lockWithAdmins(tx, actor, id);
      if (user.id === actor.userId) throw badRequest('No puedes cambiar tu propio rol ni tu estado.');
      const losesAdmin =
        user.role === 'ADMIN' && ((change.role ?? 'ADMIN') !== 'ADMIN' || change.status === 'DISABLED');
      if (losesAdmin && !otherAdmins) throw conflict(LAST_ADMIN);
      await tx.user.update({ where: { id: user.id }, data: change });
      if (change.role && change.role !== user.role)
        await this.record(tx, actor, 'user.role_change', user.id, { from: user.role, to: change.role });
      if (change.status && change.status !== user.status)
        await this.record(tx, actor, 'user.status_change', user.id, { from: user.status, to: change.status });
      // Un cambio de privilegios obliga a volver a entrar.
      await this.sessions.revoke({ userId: user.id }, change.status === 'DISABLED' ? 'disabled' : 'admin', tx);
      return user.id;
    });
    return this.get(userId);
  }

  /** Baja lógica: la cuenta deja de funcionar ya; los datos se eliminan pasado el plazo de gracia. */
  async remove(actor: Actor, id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const { user, otherAdmins } = await this.lockWithAdmins(tx, actor, id);
      if (user.id === actor.userId) throw badRequest('No puedes eliminar tu propia cuenta de administración.');
      if (user.deletedAt) throw conflict('Esa cuenta ya está eliminada.');
      if (user.role === 'ADMIN' && !otherAdmins) throw conflict(LAST_ADMIN);
      await tx.user.update({ where: { id: user.id }, data: { deletedAt: new Date() } });
      await this.sessions.revoke({ userId: user.id }, 'admin', tx);
      await this.record(tx, actor, 'user.delete', user.id);
    });
  }

  async restore(actor: Actor, id: string) {
    const userId = await this.prisma.$transaction(async (tx) => {
      const { user } = await this.lockWithAdmins(tx, actor, id);
      if (!user.deletedAt) throw conflict('Esa cuenta no está eliminada.');
      await tx.user.update({ where: { id: user.id }, data: { deletedAt: null } });
      await this.record(tx, actor, 'user.restore', user.id);
      return user.id;
    });
    return this.get(userId);
  }

  async revokeSessions(actor: Actor, id: string): Promise<number> {
    return this.prisma.$transaction(async (tx) => {
      const { user } = await this.lockWithAdmins(tx, actor, id);
      const count = await this.sessions.revoke({ userId: user.id }, 'admin', tx);
      await this.record(tx, actor, 'user.sessions_revoke', user.id, { count });
      return count;
    });
  }

  /** Enlace para que la persona elija contraseña: quien administra nunca la conoce. */
  async resetLink(actor: Actor, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const { user } = await this.lockWithAdmins(tx, actor, id);
      if (user.status !== 'ACTIVE' || user.deletedAt) throw conflict('La cuenta no está activa.');
      const link = await this.tokens.issuePasswordReset(user.id, tx);
      await this.record(tx, actor, 'user.reset_link', user.id);
      return link;
    });
  }

  // --------------------------------------------------------------- privado

  /**
   * Bloquea de una vez al objetivo, a quien actúa y a los administradores activos, en orden de id, ANTES de
   * decidir nada. Si cada transacción bloqueara primero su objetivo y luego a los administradores, dos bajas
   * cruzadas se esperarían entre sí (interbloqueo, 40P01). Con un único orden global una espera a la otra, y al
   * entrar la segunda ve el estado ya confirmado de la primera: nunca queda la plataforma sin administradores.
   *
   * Quien actúa tiene que seguir siendo administrador activo y sin baja AHORA: el guard lo comprobó al
   * recibir la petición, pero pudo dejar de serlo mientras esperaba (403). La línea de órdenes (`userId`
   * nulo) no tiene fila que bloquear. Se usa FOR NO KEY UPDATE y no FOR UPDATE: este último choca con el
   * FOR KEY SHARE que toma cada inserción con clave foránea hacia `users` (sesiones, tokens) y las
   * frenaría; el primero sigue excluyendo a otros cambios de la fila, que es lo que hace falta.
   * Devuelve los id (los de la base, no el texto recibido) de los administradores activos.
   */
  private async lockAdmins(tx: Db, actor: Actor, id: string | null): Promise<string[]> {
    const rows = await tx.$queryRaw<{ id: string; admin: boolean }[]>`
      SELECT id, (role = 'ADMIN' AND status = 'ACTIVE' AND deleted_at IS NULL) AS admin
        FROM users
       WHERE id = ${id}::uuid OR id = ${actor.userId}::uuid OR (role = 'ADMIN' AND status = 'ACTIVE' AND deleted_at IS NULL)
       ORDER BY id FOR NO KEY UPDATE`;
    if (actor.userId && !rows.some((r) => r.id === actor.userId && r.admin)) throw forbidden();
    return rows.filter((r) => r.admin).map((r) => r.id);
  }

  private async lockWithAdmins(tx: Db, actor: Actor, id: string): Promise<{ user: User; otherAdmins: number }> {
    const admins = await this.lockAdmins(tx, actor, id);
    const user = await tx.user.findUnique({ where: { id } });
    if (!user) throw notFound('Usuario no encontrado.');
    // Se compara con el id de la fila: el recibido puede venir escrito de otra forma (mayúsculas).
    return { user, otherAdmins: admins.filter((a) => a !== user.id).length };
  }

  private record(db: Db, actor: Actor, action: AuditAction, id: string, metadata: Prisma.InputJsonObject = {}) {
    return this.audit.recordIn(db, {
      action,
      actorId: actor.userId,
      target: { type: 'user', id },
      meta: actor.meta,
      metadata: actor.userId ? metadata : { ...metadata, via: 'cli' },
    });
  }
}
