import { InjectQueue, Processor } from '@nestjs/bullmq';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { AppConfig } from '../config/app-config.js';
import { PrismaService } from '../database/prisma.service.js';
import { MetricsService } from '../metrics/metrics.service.js';
import { MAINTENANCE_QUEUE } from '../queues/queues.js';
import { TrackedProcessor } from '../queues/tracked.processor.js';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Las sesiones cerradas se guardan un tiempo para poder investigar un incidente. */
const CLOSED_SESSION_DAYS = 30;

/** Limpieza periódica de lo caducado. */
@Injectable()
@Processor(MAINTENANCE_QUEUE, { concurrency: 1 })
export class MaintenanceProcessor extends TrackedProcessor implements OnApplicationBootstrap {
  constructor(
    prisma: PrismaService,
    metrics: MetricsService,
    private readonly config: AppConfig,
    @InjectQueue(MAINTENANCE_QUEUE) private readonly queue: Queue,
  ) {
    super(prisma, metrics);
  }

  async onApplicationBootstrap() {
    await this.queue.upsertJobScheduler('cleanup', { every: HOUR }, { name: 'cleanup', opts: { attempts: 3 } });
  }

  async process(): Promise<Record<string, number>> {
    const now = Date.now();
    const before = (ms: number) => ({ lt: new Date(now - ms) });
    const [sessions, resets, verifications, users, failures] = [
      await this.prisma.session.deleteMany({
        where: {
          OR: [
            { revokedAt: before(CLOSED_SESSION_DAYS * DAY) },
            { expiresAt: before(CLOSED_SESSION_DAYS * DAY) },
            { lastSeenAt: before(this.config.sessionIdleMs + CLOSED_SESSION_DAYS * DAY) },
          ],
        },
      }),
      await this.prisma.passwordResetToken.deleteMany({ where: { expiresAt: before(0) } }),
      await this.prisma.emailVerificationToken.deleteMany({ where: { expiresAt: before(0) } }),
      // Cuentas dadas de baja: pasado el plazo, se borran con todo su progreso.
      await this.prisma.user.deleteMany({ where: { deletedAt: before(this.config.deletedUserGraceDays * DAY) } }),
      await this.prisma.jobFailure.deleteMany({ where: { failedAt: before(90 * DAY) } }),
    ];
    const summary = {
      sessions: sessions.count,
      tokens: resets.count + verifications.count,
      users: users.count,
      failures: failures.count,
    };
    if (Object.values(summary).some((n) => n > 0)) this.logger.log({ summary }, 'Limpieza');
    return summary;
  }
}
