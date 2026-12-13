import { Processor } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Job } from 'bullmq';
import { OneTimeTokenService } from '../auth/one-time-token.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { MetricsService } from '../metrics/metrics.service.js';
import { MAIL_QUEUE, type MailJob } from '../queues/queues.js';
import { TrackedProcessor } from '../queues/tracked.processor.js';
import { MailerService } from './mailer.service.js';

const FOOTER = '\n\nSi no has sido tú, puedes ignorar este mensaje.\n\nCyberForge';
const time = (d: Date) =>
  d.toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Madrid' });

@Injectable()
@Processor(MAIL_QUEUE, { concurrency: 2, limiter: { max: 20, duration: 60_000 } })
export class MailProcessor extends TrackedProcessor {
  constructor(
    prisma: PrismaService,
    metrics: MetricsService,
    private readonly mailer: MailerService,
    private readonly tokens: OneTimeTokenService,
  ) {
    super(prisma, metrics);
  }

  async process({ data }: Job<MailJob>): Promise<void> {
    switch (data.kind) {
      case 'password-reset':
        return this.passwordReset(data.identifier);
      case 'verify-email':
        return this.verifyEmail(data.userId, data.email);
      case 'password-changed':
        return this.passwordChanged(data.userId);
    }
  }

  private async passwordReset(identifier: string): Promise<void> {
    const user = await this.prisma.user.findFirst({
      where: {
        ...(identifier.includes('@') ? { email: identifier } : { username: identifier, email: { not: null } }),
        status: 'ACTIVE',
        deletedAt: null,
      },
    });
    if (!user) return; // Sin cuenta o sin correo verificado: no hay a quién escribir.
    const { url, expiresAt } = await this.tokens.issuePasswordReset(user.id);
    await this.mailer.send({
      to: user.email!,
      subject: 'Restablece tu contraseña de CyberForge',
      text: `Hola, ${user.username}:\n\nAbre este enlace para elegir una contraseña nueva. Solo funciona una vez y caduca el ${time(expiresAt)}.\n\n${url}${FOOTER}`,
    });
  }

  private async verifyEmail(userId: string, email: string): Promise<void> {
    const user = await this.prisma.user.findFirst({ where: { id: userId, status: 'ACTIVE', deletedAt: null } });
    // Si la dirección ya es de alguien no se envía nada: tampoco se le dice a quien lo pidió.
    if (!user || (await this.prisma.user.findUnique({ where: { email }, select: { id: true } }))) return;
    const { url, expiresAt } = await this.tokens.issueEmailVerification(userId, email);
    await this.mailer.send({
      to: email,
      subject: 'Confirma tu correo en CyberForge',
      text: `Hola, ${user.username}:\n\nAbre este enlace para confirmar que esta dirección es tuya. Caduca el ${time(expiresAt)}.\n\n${url}${FOOTER}`,
    });
  }

  private async passwordChanged(userId: string): Promise<void> {
    const user = await this.prisma.user.findFirst({ where: { id: userId, deletedAt: null, email: { not: null } } });
    if (!user) return;
    await this.mailer.send({
      to: user.email!,
      subject: 'Tu contraseña de CyberForge ha cambiado',
      text: `Hola, ${user.username}:\n\nSe ha cambiado la contraseña de tu cuenta y se han cerrado todas las sesiones.\n\nSi no has sido tú, restablécela desde la pantalla de acceso y avisa a quien administra la plataforma.\n\nCyberForge`,
    });
  }
}
