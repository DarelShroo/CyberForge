import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import type { JobsOptions, Queue } from 'bullmq';
import { CounterService } from '../cache/counter.service.js';
import { sha256 } from '../common/crypto.js';
import { notFound, unavailable } from '../common/errors.js';
import { AppConfig } from '../config/app-config.js';
import {
  CONTENT_QUEUE,
  type ContentJob,
  MAIL_QUEUE,
  type MailJob,
  MAINTENANCE_QUEUE,
  type QueueName,
} from './queues.js';

/** Correos por destinatario y hora: la plataforma no debe servir para molestar a nadie. */
const MAX_MAILS_PER_HOUR = 5;
const STATES = ['waiting', 'active', 'delayed', 'completed', 'failed'] as const;

/** Única puerta para encolar trabajos y consultar las colas. */
@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);
  private readonly queues: Record<QueueName, Queue>;

  constructor(
    @InjectQueue(MAIL_QUEUE) private readonly mail: Queue<MailJob>,
    @InjectQueue(CONTENT_QUEUE) private readonly content: Queue<ContentJob>,
    @InjectQueue(MAINTENANCE_QUEUE) maintenance: Queue,
    private readonly config: AppConfig,
    private readonly counters: CounterService,
  ) {
    this.queues = { mail, content, maintenance };
    for (const q of Object.values(this.queues))
      q.on('error', (err) => this.logger.warn(`Cola ${q.name}: ${err.message}`));
  }

  /**
   * Encola un correo. Nunca hace fallar la operación que lo pide: el cambio
   * ya está en PostgreSQL y el correo se puede volver a pedir. Repetir la
   * misma petición en menos de un minuto no envía otro.
   */
  async sendMail(job: MailJob): Promise<void> {
    if (!this.config.mailEnabled) return;
    const subject = `${job.kind}:${sha256(job.kind === 'password-reset' ? job.identifier : job.userId).slice(0, 32)}`;
    const id = job.kind === 'verify-email' ? `${subject}:${sha256(job.email).slice(0, 16)}` : subject;
    const options: JobsOptions = { deduplication: { id, ttl: 60_000 } };
    if ((await this.counters.hit(`mail:${subject}`, 3_600_000)).count > MAX_MAILS_PER_HOUR) {
      this.logger.warn({ kind: job.kind }, 'Límite de correos alcanzado; no se envía');
      return;
    }
    try {
      await this.mail.add(job.kind, job, options);
    } catch (err) {
      this.logger.error({ err, kind: job.kind }, 'No se pudo encolar el correo');
    }
  }

  async requestContentSync(force: boolean): Promise<{ jobId: string }> {
    try {
      const job = await this.content.add('sync', { reason: 'admin', force }, { attempts: 1 });
      return { jobId: job.id! };
    } catch (err) {
      this.logger.error({ err }, 'No se pudo encolar la publicación del contenido');
      throw unavailable('La cola de trabajos no está disponible. Inténtalo en unos minutos.');
    }
  }

  async counts(): Promise<Record<QueueName, Record<string, number>>> {
    const entries = await Promise.all(
      Object.entries(this.queues).map(async ([name, q]) => [name, await q.getJobCounts(...STATES)] as const),
    );
    return Object.fromEntries(entries) as Record<QueueName, Record<string, number>>;
  }

  async failed(queue: QueueName) {
    const jobs = await this.queues[queue].getFailed(0, 49);
    return jobs.map((j) => ({
      id: j.id,
      name: j.name,
      attempts: j.attemptsMade,
      error: j.failedReason,
      failedAt: j.finishedOn ? new Date(j.finishedOn) : null,
    }));
  }

  async retry(queue: QueueName, jobId: string): Promise<void> {
    const job = await this.queues[queue].getJob(jobId);
    if (!job || !(await job.isFailed())) throw notFound('No hay ningún trabajo fallido con ese identificador.');
    await job.retry('failed', { resetAttemptsMade: true });
  }
}
