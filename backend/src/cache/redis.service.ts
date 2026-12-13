import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Redis, type RedisOptions } from 'ioredis';
import { AppConfig } from '../config/app-config.js';

/** Opciones de conexión a partir de REDIS_URL (las comparte BullMQ). */
export function redisOptions(url: string): RedisOptions {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: Number(u.port || 6379),
    username: decodeURIComponent(u.username) || undefined,
    password: decodeURIComponent(u.password) || undefined,
    db: Number(u.pathname.slice(1) || 0),
    tls: u.protocol === 'rediss:' ? {} : undefined,
  };
}

/**
 * Conexión para caché y límites de peticiones. Nada de lo que guarda es
 * imprescindible: si Redis cae, las órdenes fallan al momento (sin encolarse)
 * y quien las usa sigue sin ellas.
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  readonly client: Redis;

  constructor(config: AppConfig) {
    this.client = new Redis({
      ...redisOptions(config.redisUrl),
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      commandTimeout: 1_000,
      retryStrategy: (times) => Math.min(times * 200, 5_000),
    });
    this.client.on('error', (err: Error) => this.logger.warn(`Redis: ${err.message}`));
  }

  async onModuleInit() {
    // Da tiempo a la primera conexión; si no llega, se sigue sin caché.
    if (this.client.status !== 'ready') {
      await Promise.race([
        new Promise<void>((resolve) => this.client.once('ready', resolve)),
        new Promise<void>((resolve) => setTimeout(resolve, 3_000).unref()),
      ]);
    }
  }

  onModuleDestroy() {
    this.client.disconnect();
  }

  async ping(): Promise<void> {
    await this.client.ping();
  }
}
