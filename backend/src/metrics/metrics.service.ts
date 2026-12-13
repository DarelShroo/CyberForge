import { Injectable } from '@nestjs/common';
import { collectDefaultMetrics, Counter, Gauge, Histogram, Registry } from '@prometheus-io/client';
import type { NextFunction, Request, Response } from 'express';
import { RedisService } from '../cache/redis.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { JobsService } from '../queues/jobs.service.js';

const PREFIX = 'cyberforge_';

/** Métricas de Prometheus del proceso (API o worker). Ninguna etiqueta lleva datos de usuarios. */
@Injectable()
export class MetricsService {
  readonly registry = new Registry();
  private readonly http: Histogram<'method' | 'route' | 'status'>;
  private readonly internalErrors: Counter;
  private readonly jobs: Histogram<'queue' | 'job' | 'result'>;

  constructor(prisma: PrismaService, redis: RedisService, queues: JobsService) {
    const registers = [this.registry];
    collectDefaultMetrics({ register: this.registry, prefix: PREFIX });
    this.http = new Histogram({
      name: `${PREFIX}http_request_duration_seconds`,
      help: 'Duración de las peticiones HTTP',
      labelNames: ['method', 'route', 'status'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
      registers,
    });
    this.internalErrors = new Counter({ name: `${PREFIX}internal_errors_total`, help: 'Respuestas 5xx', registers });
    this.jobs = new Histogram({
      name: `${PREFIX}job_duration_seconds`,
      help: 'Duración de los trabajos en segundo plano, por resultado',
      labelNames: ['queue', 'job', 'result'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 5, 15, 60, 300],
      registers,
    });

    // Se comprueban al recoger las métricas: siempre son del momento.
    const probe = (ping: () => Promise<void>) =>
      ping().then(
        () => 1,
        () => 0,
      );
    const up = new Gauge({
      name: `${PREFIX}dependency_up`,
      help: '1 si la dependencia responde',
      labelNames: ['dependency'],
      registers,
      collect: async () => {
        const [postgres, redisUp] = await Promise.all([probe(() => prisma.ping()), probe(() => redis.ping())]);
        up.set({ dependency: 'postgres' }, postgres);
        up.set({ dependency: 'redis' }, redisUp);
      },
    });
    const queued = new Gauge({
      name: `${PREFIX}queue_jobs`,
      help: 'Trabajos por cola y estado',
      labelNames: ['queue', 'state'],
      registers,
      collect: async () => {
        queued.reset();
        const counts = await queues.counts().catch(() => ({}));
        for (const [queue, states] of Object.entries(counts))
          for (const [state, n] of Object.entries(states)) queued.set({ queue, state }, n);
      },
    });
  }

  /** Middleware: mide cada petición con la PLANTILLA de su ruta, nunca con la URL. */
  readonly middleware = (req: Request, res: Response, next: NextFunction): void => {
    const end = this.http.startTimer();
    res.once('close', () => {
      const route = (req.route as { path?: unknown } | undefined)?.path;
      end({ method: req.method, route: typeof route === 'string' ? route : 'other', status: res.statusCode });
      if (res.statusCode >= 500) this.internalErrors.inc();
    });
    next();
  };

  observeJob(queue: string, job: string, result: 'completed' | 'failed', ms: number): void {
    this.jobs.observe({ queue, job, result }, ms / 1000);
  }
}
