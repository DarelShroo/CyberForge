import { Injectable } from '@nestjs/common';
import { randomToken, sha256 } from '../common/crypto.js';
import { AppConfig } from '../config/app-config.js';
import type { Db } from '../database/prisma.service.js';
import { PrismaService } from '../database/prisma.service.js';

const RESET_TTL_MS = 60 * 60_000;
const VERIFY_TTL_MS = 24 * 60 * 60_000;

/**
 * Enlaces de un solo uso. Solo se guarda el hash del token, y este viaja en el
 * fragmento (#) de la URL, que el navegador nunca envía al servidor: no acaba
 * en los registros del proxy ni en la cabecera Referer.
 */
@Injectable()
export class OneTimeTokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  private link(route: string, token: string): string {
    return new URL(`/#/${route}?token=${token}`, this.config.publicUrl).toString();
  }

  /** Crea un enlace para elegir contraseña nueva e invalida los anteriores. */
  async issuePasswordReset(userId: string, db: Db = this.prisma): Promise<{ url: string; expiresAt: Date }> {
    const token = randomToken();
    const expiresAt = new Date(Date.now() + RESET_TTL_MS);
    await db.passwordResetToken.deleteMany({ where: { userId } });
    await db.passwordResetToken.create({ data: { userId, tokenHash: sha256(token), expiresAt } });
    return { url: this.link('restablecer', token), expiresAt };
  }

  async issueEmailVerification(userId: string, email: string): Promise<{ url: string; expiresAt: Date }> {
    const token = randomToken();
    const expiresAt = new Date(Date.now() + VERIFY_TTL_MS);
    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.deleteMany({ where: { userId } }),
      this.prisma.emailVerificationToken.create({ data: { userId, email, tokenHash: sha256(token), expiresAt } }),
    ]);
    return { url: this.link('verificar', token), expiresAt };
  }

  /** Consume el token (solo funciona una vez, también ante peticiones simultáneas). */
  async consumePasswordReset(token: string, db: Db): Promise<string | null> {
    const tokenHash = sha256(token);
    const { count } = await db.passwordResetToken.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (count !== 1) return null;
    return (await db.passwordResetToken.findUniqueOrThrow({ where: { tokenHash } })).userId;
  }

  async consumeEmailVerification(token: string, db: Db): Promise<{ userId: string; email: string } | null> {
    const tokenHash = sha256(token);
    const { count } = await db.emailVerificationToken.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (count !== 1) return null;
    const { userId, email } = await db.emailVerificationToken.findUniqueOrThrow({ where: { tokenHash } });
    return { userId, email };
  }
}
