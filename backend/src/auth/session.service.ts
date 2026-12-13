import { Injectable } from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { hmac, randomToken, safeEqual, sha256, TOKEN_RE } from '../common/crypto.js';
import type { Principal, RequestMeta } from '../common/request.js';
import { AppConfig } from '../config/app-config.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';

/** Cada cuánto se anota como mucho la última actividad de una sesión. */
const TOUCH_MS = 5 * 60_000;

export type RevokeReason = 'logout' | 'rotated' | 'user' | 'admin' | 'password-change' | 'password-reset' | 'disabled';

/**
 * Sesiones de servidor. El navegador guarda un token aleatorio de 256 bits en
 * una cookie HttpOnly; la base de datos, solo su SHA-256. Cada petición la
 * consulta, así que una revocación tiene efecto inmediato.
 */
@Injectable()
export class SessionService {
  /**
   * Con HTTPS se usa el prefijo __Host-: el navegador solo acepta la cookie si
   * es Secure, sin Domain y con Path=/, de modo que otro subdominio no puede
   * fijar ni sobrescribir la sesión.
   */
  readonly cookieName: string;
  private readonly cookie: CookieOptions;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {
    this.cookieName = config.secure ? '__Host-cf_session' : 'cf_session';
    this.cookie = { httpOnly: true, secure: config.secure, sameSite: 'lax', path: '/' };
  }

  /** Token de la cookie, o null si no hay o no tiene la forma esperada. */
  readToken(req: Request): string | null {
    for (const part of (req.headers.cookie ?? '').split(';')) {
      const i = part.indexOf('=');
      if (i > 0 && part.slice(0, i).trim() === this.cookieName) {
        const value = part.slice(i + 1).trim();
        return TOKEN_RE.test(value) ? value : null;
      }
    }
    return null;
  }

  /** Crea una sesión nueva (siempre con token nuevo) y devuelve el token en claro. */
  async create(userId: string, meta: RequestMeta, db: Db = this.prisma): Promise<string> {
    const token = randomToken();
    await db.session.create({
      data: {
        userId,
        tokenHash: sha256(token),
        ip: meta.ip,
        userAgent: meta.userAgent,
        expiresAt: new Date(Date.now() + this.config.sessionAbsoluteMs),
      },
    });
    return token;
  }

  /** Identidad de un token vigente, o null: caducada, revocada o de una cuenta que no puede entrar. */
  async resolve(token: string): Promise<{ principal: Principal; tokenHash: string } | null> {
    const tokenHash = sha256(token);
    const s = await this.prisma.session.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        lastSeenAt: true,
        expiresAt: true,
        revokedAt: true,
        user: {
          select: {
            id: true,
            username: true,
            role: true,
            status: true,
            deletedAt: true,
            createdAt: true,
            profile: { select: { displayName: true } },
          },
        },
      },
    });
    const now = Date.now();
    if (!s || s.revokedAt || s.expiresAt.getTime() <= now || now - s.lastSeenAt.getTime() > this.config.sessionIdleMs)
      return null;
    if (s.user.status !== 'ACTIVE' || s.user.deletedAt) return null;
    if (now - s.lastSeenAt.getTime() > TOUCH_MS) {
      await this.prisma.session.updateMany({
        where: { id: s.id, revokedAt: null },
        data: { lastSeenAt: new Date(now) },
      });
    }
    return {
      tokenHash,
      principal: {
        userId: s.user.id,
        sessionId: s.id,
        username: s.user.username,
        name: s.user.profile?.displayName ?? s.user.username,
        role: s.user.role,
        createdAt: s.user.createdAt,
      },
    };
  }

  async revoke(
    where: { id?: string; tokenHash?: string; userId?: string; except?: string },
    reason: RevokeReason,
    db: Db = this.prisma,
  ): Promise<number> {
    if (!where.id && !where.tokenHash && !where.userId) throw new Error('Falta indicar qué sesiones revocar');
    const { count } = await db.session.updateMany({
      where: {
        id: where.except ? { not: where.except } : where.id,
        tokenHash: where.tokenHash,
        userId: where.userId,
        revokedAt: null,
      },
      data: { revokedAt: new Date(), revokeReason: reason },
    });
    return count;
  }

  list(userId: string) {
    const idle = new Date(Date.now() - this.config.sessionIdleMs);
    return this.prisma.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() }, lastSeenAt: { gt: idle } },
      select: { id: true, createdAt: true, lastSeenAt: true, ip: true, userAgent: true },
      orderBy: { lastSeenAt: 'desc' },
      take: 50,
    });
  }

  /**
   * Token CSRF ligado a la sesión: HMAC del hash de su token. No hay que
   * guardarlo, cambia al rotar la sesión y otro origen no puede leerlo.
   */
  csrfToken(tokenHash: string): string {
    return hmac(this.config.appSecret, `csrf:${tokenHash}`);
  }

  checkCsrf(tokenHash: string, given: string | undefined): boolean {
    return given !== undefined && safeEqual(this.csrfToken(tokenHash), given);
  }

  setCookie(res: Response, token: string): void {
    res.cookie(this.cookieName, token, { ...this.cookie, maxAge: this.config.sessionAbsoluteMs });
  }

  clearCookie(res: Response): void {
    res.clearCookie(this.cookieName, this.cookie);
  }
}
