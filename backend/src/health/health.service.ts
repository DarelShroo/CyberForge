import { Injectable } from '@nestjs/common';
import { RedisService } from '../cache/redis.service.js';
import { PrismaService } from '../database/prisma.service.js';

type State = 'up' | 'down';
const TIMEOUT_MS = 2_000;

async function probe(ping: () => Promise<void>): Promise<State> {
  let timer: NodeJS.Timeout;
  const timeout = new Promise<never>(
    (_, reject) => (timer = setTimeout(() => reject(new Error('Sin respuesta')), TIMEOUT_MS)),
  );
  return Promise.race([ping(), timeout])
    .then(
      () => 'up' as const,
      () => 'down' as const,
    )
    .finally(() => clearTimeout(timer));
}

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /** PostgreSQL es imprescindible. Sin Redis la API sigue (sin correo ni colas): se avisa, pero está lista. */
  async check(): Promise<{ ready: boolean; degraded: boolean; checks: { database: State; redis: State } }> {
    const [database, redis] = await Promise.all([probe(() => this.prisma.ping()), probe(() => this.redis.ping())]);
    return { ready: database === 'up', degraded: redis === 'down', checks: { database, redis } };
  }
}
