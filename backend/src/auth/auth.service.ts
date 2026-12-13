import { Injectable } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { sha256 } from '../common/crypto.js';
import { AppError, badRequest, conflict, forbidden, notFound, unauthorized, unavailable } from '../common/errors.js';
import type { Principal, RequestMeta } from '../common/request.js';
import { AppConfig } from '../config/app-config.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { LegacyClaimService } from '../legacy-import/legacy-claim.service.js';
import { JobsService } from '../queues/jobs.service.js';
import type { ChangePasswordDto, LoginDto, RegisterDto, ResetPasswordDto, SetEmailDto } from './dto.js';
import { LoginGuardService } from './login-guard.service.js';
import { OneTimeTokenService } from './one-time-token.service.js';
import { PasswordService } from './password.service.js';
import { SessionService } from './session.service.js';

const isDuplicate = (err: unknown) => err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
const BAD_LINK = 'El enlace no es válido o ha caducado. Pide uno nuevo.';

export const publicProfile = (p: Principal) => ({
  id: p.userId,
  username: p.username,
  name: p.name,
  role: p.role,
  createdAt: p.createdAt,
});

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    private readonly passwords: PasswordService,
    private readonly sessions: SessionService,
    private readonly guard: LoginGuardService,
    private readonly tokens: OneTimeTokenService,
    private readonly audit: AuditService,
    private readonly jobs: JobsService,
    private readonly legacy: LegacyClaimService,
  ) {}

  /** Lo que la pantalla de acceso necesita saber de la instalación. Sin recuentos ni nombres. */
  async installation() {
    const anyone = await this.prisma.user.findFirst({ select: { id: true } });
    return {
      registration: this.config.registration,
      hasProfiles: anyone !== null,
      legacyProgress: await this.legacy.isOpen(),
      mail: this.config.mailEnabled,
    };
  }

  // ------------------------------------------------------ registro y acceso

  async register(
    { username, password, name, claimCode }: RegisterDto,
    meta: RequestMeta,
  ): Promise<{ token: string; adoptedLegacy: boolean }> {
    if (this.config.registration === 'closed')
      throw forbidden('El registro de perfiles nuevos está cerrado en esta instalación.');
    this.passwords.assertAcceptable(password, username);
    const taken = () => conflict('Ese nombre de usuario ya existe.');
    // Rechazos baratos antes de gastar Argon2; la transacción los vuelve a comprobar.
    if (await this.prisma.user.findUnique({ where: { username }, select: { id: true } })) throw taken();
    if (claimCode) await this.legacy.assertValid(claimCode);
    const passwordHash = await this.passwords.hash(password);
    try {
      const token = await this.prisma.$transaction(async (tx) => {
        // El rol no se acepta de la petición: toda alta es de alumno.
        const user = await tx.user.create({
          data: {
            username,
            passwordHash,
            lastLoginAt: new Date(),
            profile: { create: { displayName: name || username, adoptedLegacyAt: claimCode ? new Date() : null } },
          },
        });
        if (claimCode) {
          await this.legacy.claim(tx, user.id, claimCode);
          await this.audit.recordIn(tx, { action: 'legacy.claim', actorId: user.id, meta });
        }
        await this.audit.recordIn(tx, { action: 'auth.register', actorId: user.id, meta });
        return this.sessions.create(user.id, meta, tx);
      });
      return { token, adoptedLegacy: Boolean(claimCode) };
    } catch (err) {
      throw isDuplicate(err) ? taken() : err;
    }
  }

  /**
   * Todos los fallos responden igual y con el mismo coste: no existe, está
   * desactivada, o la contraseña no es correcta.
   */
  async login(
    { username: identifier, password }: LoginDto,
    meta: RequestMeta,
    previousToken: string | null,
  ): Promise<string> {
    await this.countAttempt(identifier, meta);
    // Un nombre de usuario no puede llevar @: no hay ambigüedad con el correo.
    const user = await this.prisma.user.findUnique({
      where: identifier.includes('@') ? { email: identifier } : { username: identifier },
    });
    const usable = user?.status === 'ACTIVE' && !user.deletedAt;
    const { ok, rehash } = await this.passwords.verify(usable ? user.passwordHash : null, password);
    if (!ok || !user) {
      await this.audit.record({ action: 'auth.login', outcome: 'failure', actorId: user?.id, meta });
      throw unauthorized('Usuario o contraseña incorrectos.');
    }
    const upgraded = rehash ? await this.passwords.hash(password) : null;
    const token = await this.prisma.$transaction(async (tx) => {
      // Solo si nadie la ha cambiado entretanto.
      if (upgraded)
        await tx.user.updateMany({
          where: { id: user.id, passwordHash: user.passwordHash },
          data: { passwordHash: upgraded },
        });
      await tx.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
      // Rotación: la sesión que trajera el navegador deja de valer.
      if (previousToken) await this.sessions.revoke({ tokenHash: sha256(previousToken) }, 'rotated', tx);
      await this.audit.recordIn(tx, { action: 'auth.login', actorId: user.id, meta });
      return this.sessions.create(user.id, meta, tx);
    });
    await this.guard.succeeded(identifier, meta.ip ?? '');
    return token;
  }

  async logout(token: string | null, user: Principal | undefined, meta: RequestMeta): Promise<void> {
    if (!token) return;
    const count = await this.sessions.revoke({ tokenHash: sha256(token) }, 'logout');
    if (count && user) await this.audit.record({ action: 'auth.logout', actorId: user.userId, meta });
  }

  // ------------------------------------------------------------ contraseña

  async changePassword(user: Principal, dto: ChangePasswordDto, meta: RequestMeta): Promise<string> {
    await this.assertPassword(user, dto.current, meta, 'auth.password_change');
    this.passwords.assertAcceptable(dto.password, user.username);
    const passwordHash = await this.passwords.hash(dto.password);
    const token = await this.prisma.$transaction(async (tx) => {
      await this.setPassword(tx, user.userId, passwordHash, 'password-change');
      await this.audit.recordIn(tx, { action: 'auth.password_change', actorId: user.userId, meta });
      return this.sessions.create(user.userId, meta, tx);
    });
    await this.jobs.sendMail({ kind: 'password-changed', userId: user.userId });
    return token;
  }

  /**
   * Responde siempre lo mismo y sin mirar la base de datos: es el worker quien
   * averigua si hay una cuenta a la que escribir.
   */
  async forgotPassword(identifier: string, meta: RequestMeta): Promise<void> {
    if (!this.config.mailEnabled)
      throw unavailable(
        'La recuperación por correo no está configurada. Pide un enlace a quien administra la plataforma.',
      );
    await this.jobs.sendMail({ kind: 'password-reset', identifier });
    await this.audit.record({ action: 'auth.password_reset_request', meta });
  }

  async resetPassword({ token, password }: ResetPasswordDto, meta: RequestMeta): Promise<void> {
    const userId = await this.prisma.$transaction(async (tx) => {
      const id = await this.tokens.consumePasswordReset(token, tx);
      const user = id ? await tx.user.findUnique({ where: { id } }) : null;
      if (!user || user.status !== 'ACTIVE' || user.deletedAt) throw badRequest(BAD_LINK);
      // Si la contraseña no es aceptable la transacción se deshace y el enlace sigue valiendo.
      this.passwords.assertAcceptable(password, user.username);
      await this.setPassword(tx, user.id, await this.passwords.hash(password), 'password-reset');
      await this.audit.recordIn(tx, { action: 'auth.password_reset', actorId: user.id, meta });
      return user.id;
    });
    await this.jobs.sendMail({ kind: 'password-changed', userId });
  }

  /** Contraseña nueva, todas las sesiones cerradas y enlaces pendientes anulados, a la vez. */
  private async setPassword(
    tx: Db,
    userId: string,
    passwordHash: string,
    reason: 'password-change' | 'password-reset',
  ): Promise<void> {
    await tx.user.update({ where: { id: userId }, data: { passwordHash, passwordChangedAt: new Date() } });
    await this.sessions.revoke({ userId }, reason, tx);
    await tx.passwordResetToken.deleteMany({ where: { userId } });
  }

  // ---------------------------------------------------------------- correo

  async account(user: Principal) {
    const { email } = await this.prisma.user.findUniqueOrThrow({ where: { id: user.userId }, select: { email: true } });
    return { ...publicProfile(user), email };
  }

  async setEmail(user: Principal, { email, password }: SetEmailDto, meta: RequestMeta): Promise<{ pending: boolean }> {
    if (email !== null && !this.config.mailEnabled)
      throw unavailable('El correo no está configurado en esta instalación.');
    await this.assertPassword(user, password, meta, 'auth.email_change_request');
    if (email === null) {
      await this.prisma.$transaction(async (tx) => {
        await tx.user.update({ where: { id: user.userId }, data: { email: null, emailVerifiedAt: null } });
        await tx.emailVerificationToken.deleteMany({ where: { userId: user.userId } });
        await this.audit.recordIn(tx, {
          action: 'auth.email_change_request',
          actorId: user.userId,
          meta,
          metadata: { removed: true },
        });
      });
      return { pending: false };
    }
    // No se dice si la dirección ya la usa otra cuenta: el worker lo resuelve.
    await this.jobs.sendMail({ kind: 'verify-email', userId: user.userId, email });
    await this.audit.record({ action: 'auth.email_change_request', actorId: user.userId, meta });
    return { pending: true };
  }

  async verifyEmail(token: string, meta: RequestMeta): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        const verified = await this.tokens.consumeEmailVerification(token, tx);
        if (!verified) throw badRequest(BAD_LINK);
        await tx.user.update({
          where: { id: verified.userId },
          data: { email: verified.email, emailVerifiedAt: new Date() },
        });
        await this.audit.recordIn(tx, { action: 'auth.email_verified', actorId: verified.userId, meta });
      });
    } catch (err) {
      throw isDuplicate(err) ? badRequest(BAD_LINK) : err;
    }
  }

  // ---------------------------------------------------- perfil y sesiones

  async updateProfile(user: Principal, name: string) {
    await this.prisma.profile.update({ where: { userId: user.userId }, data: { displayName: name } });
    return publicProfile({ ...user, name });
  }

  async listSessions(user: Principal) {
    return (await this.sessions.list(user.userId)).map((s) => ({ ...s, current: s.id === user.sessionId }));
  }

  async revokeSession(user: Principal, sessionId: string, meta: RequestMeta): Promise<void> {
    // userId en la condición: el identificador de una sesión ajena no encuentra nada.
    if (!(await this.sessions.revoke({ id: sessionId, userId: user.userId }, 'user')))
      throw notFound('Esa sesión ya no existe.');
    await this.audit.record({
      action: 'auth.session_revoke',
      actorId: user.userId,
      target: { type: 'session', id: sessionId },
      meta,
    });
  }

  async revokeSessions(user: Principal, { keepCurrent }: { keepCurrent: boolean }, meta: RequestMeta): Promise<number> {
    const count = await this.sessions.revoke(
      { userId: user.userId, except: keepCurrent ? user.sessionId : undefined },
      'user',
    );
    await this.audit.record({
      action: 'auth.sessions_revoke_all',
      actorId: user.userId,
      meta,
      metadata: { count, keepCurrent },
    });
    return count;
  }

  // --------------------------------------------------------------- privado

  private async countAttempt(identifier: string, meta: RequestMeta, actorId?: string): Promise<void> {
    const { allowed, firstBlock } = await this.guard.attempt(identifier, meta.ip ?? '');
    if (firstBlock) await this.audit.record({ action: 'auth.lockout', outcome: 'denied', actorId, meta });
    if (!allowed)
      throw new AppError(
        429,
        'TOO_MANY_ATTEMPTS',
        'Demasiados intentos fallidos. Espera 15 minutos antes de volver a probar.',
      );
  }

  /** Vuelve a pedir la contraseña antes de un cambio delicado, con el mismo freno que el acceso. */
  private async assertPassword(
    user: Principal,
    password: string,
    meta: RequestMeta,
    action: 'auth.password_change' | 'auth.email_change_request',
  ): Promise<void> {
    const key = `user:${user.userId}`;
    await this.countAttempt(key, meta, user.userId);
    const { passwordHash } = await this.prisma.user.findUniqueOrThrow({
      where: { id: user.userId },
      select: { passwordHash: true },
    });
    if (!(await this.passwords.verify(passwordHash, password)).ok) {
      await this.audit.record({ action, outcome: 'failure', actorId: user.userId, meta });
      throw new AppError(403, 'WRONG_PASSWORD', 'La contraseña actual no es correcta.');
    }
    await this.guard.succeeded(key, meta.ip ?? '');
  }
}
