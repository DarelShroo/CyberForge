import { Logger } from '@nestjs/common';
import { OnWorkerEvent, WorkerHost } from '@nestjs/bullmq';
import type { Job } from 'bullmq';
import { PrismaService } from '../database/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { MetricsService } from '../metrics/metrics.service.js';

/** Datos personales que no hace falta conservar en el historial de fallos. */
const PRIVATE = new Set(['email', 'identifier']);

/** Base de los procesadores: mide cada trabajo y guarda en PostgreSQL los que agotan sus reintentos. */
export abstract class TrackedProcessor extends WorkerHost {
  protected readonly logger = new Logger(this.constructor.name);

  constructor(
    protected readonly prisma: PrismaService,
    private readonly metrics: MetricsService,
  ) {
    super();
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.metrics.observeJob(job.queueName, job.name, 'completed', (job.finishedOn ?? 0) - (job.processedOn ?? 0));
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job | undefined, err: Error) {
    if (!job) return;
    this.metrics.observeJob(job.queueName, job.name, 'failed', Date.now() - (job.processedOn ?? Date.now()));
    const attempts = job.opts.attempts ?? 1;
    const final = job.attemptsMade >= attempts || err.name === 'UnrecoverableError';
    this.logger[final ? 'error' : 'warn'](
      { jobId: job.id, job: job.name, attempt: job.attemptsMade, attempts, err },
      final ? 'Trabajo fallido' : 'Trabajo fallido; se reintentará',
    );
    if (!final) return;
    const data = Object.fromEntries(
      Object.entries((job.data ?? {}) as Record<string, unknown>).filter(([k]) => !PRIVATE.has(k)),
    ) as Prisma.InputJsonObject;
    await this.prisma.jobFailure
      .create({
        data: {
          queue: job.queueName,
          jobName: job.name,
          jobId: String(job.id),
          attempts: job.attemptsMade,
          error: err.message.slice(0, 2_000),
          data,
        },
      })
      .catch((e: unknown) => this.logger.error({ err: e }, 'No se pudo guardar el trabajo fallido'));
  }

  @OnWorkerEvent('error')
  onError(err: Error) {
    this.logger.warn(`Cola: ${err.message}`);
  }
}
