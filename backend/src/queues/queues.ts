import type { JobsOptions } from 'bullmq';

/**
 * Colas y trabajos. Solo lo que de verdad gana por ir aparte: hablar con un
 * servidor de correo (lento y falible), publicar contenido y tareas
 * periódicas. Las acciones del alumno son transacciones inmediatas.
 *
 * Los datos de un trabajo nunca llevan contraseñas ni tokens: el worker crea
 * el token en el momento de enviar el correo.
 */
export const MAIL_QUEUE = 'mail';
export const CONTENT_QUEUE = 'content';
export const MAINTENANCE_QUEUE = 'maintenance';
export const ALL_QUEUES = [MAIL_QUEUE, CONTENT_QUEUE, MAINTENANCE_QUEUE] as const;
export type QueueName = (typeof ALL_QUEUES)[number];

export type MailJob =
  | { kind: 'password-reset'; identifier: string }
  | { kind: 'verify-email'; userId: string; email: string }
  | { kind: 'password-changed'; userId: string };

export interface ContentJob {
  reason: 'schedule' | 'admin';
  force?: boolean;
}

export const QUEUE_PREFIX = 'cf:bull';

/** Reintentos con espera exponencial; lo terminado caduca para que Redis no crezca. */
export const DEFAULT_JOB_OPTIONS: JobsOptions = {
  attempts: 5,
  backoff: { type: 'exponential', delay: 5_000, jitter: 0.3 },
  removeOnComplete: { age: 24 * 3600, count: 500 },
  removeOnFail: { age: 14 * 24 * 3600, count: 1000 },
};
