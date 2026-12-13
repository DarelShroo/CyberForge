import { InjectQueue, Processor } from '@nestjs/bullmq';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { type Job, Queue, UnrecoverableError } from 'bullmq';
import { AppConfig } from '../config/app-config.js';
import { PrismaService } from '../database/prisma.service.js';
import { MetricsService } from '../metrics/metrics.service.js';
import { CONTENT_QUEUE, type ContentJob } from '../queues/queues.js';
import { TrackedProcessor } from '../queues/tracked.processor.js';
import { ContentInvalidError, ContentPublisherService } from './content-publisher.service.js';

const SCHEDULER = 'content-sync';

/** Publica ./content cuando cambia. Así se puede editar un tema sin reconstruir ni reiniciar nada. */
@Injectable()
@Processor(CONTENT_QUEUE, { concurrency: 1 })
export class ContentProcessor extends TrackedProcessor implements OnApplicationBootstrap {
  /** Último problema avisado: un error de contenido no se repite en el registro cada pocos segundos. */
  private warned = '';

  constructor(
    prisma: PrismaService,
    metrics: MetricsService,
    private readonly publisher: ContentPublisherService,
    private readonly config: AppConfig,
    @InjectQueue(CONTENT_QUEUE) private readonly queue: Queue<ContentJob>,
  ) {
    super(prisma, metrics);
  }

  async onApplicationBootstrap() {
    const seconds = this.config.contentSyncSeconds;
    if (!seconds) await this.queue.removeJobScheduler(SCHEDULER);
    else {
      const opts = { attempts: 1, removeOnComplete: true, removeOnFail: { age: 24 * 3600, count: 50 } };
      await this.queue.upsertJobScheduler(
        SCHEDULER,
        { every: seconds * 1000 },
        { name: 'sync', data: { reason: 'schedule' }, opts },
      );
    }
  }

  async process({ data }: Job<ContentJob>) {
    try {
      const result = await this.publisher.sync({ force: data.force });
      this.warned = '';
      return result;
    } catch (err) {
      if (!(err instanceof ContentInvalidError)) throw err;
      if (data.reason === 'admin') throw new UnrecoverableError(err.message);
      if (this.warned !== err.message)
        this.logger.error(
          { problems: err.problems.slice(0, 50) },
          'El contenido no es válido: se sigue sirviendo la revisión anterior',
        );
      this.warned = err.message;
      return null;
    }
  }
}
