import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service.js';

const PREFIX = 'cf:cache:';

/** Caché de valores JSON con caducidad. Un fallo de Redis equivale a no tener caché. */
@Injectable()
export class CacheService {
  constructor(private readonly redis: RedisService) {}

  async getOrLoad<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
    const hit = await this.redis.client.get(PREFIX + key).catch(() => null);
    if (hit !== null) return JSON.parse(hit) as T;
    const value = await load();
    await this.redis.client.set(PREFIX + key, JSON.stringify(value), 'PX', ttlMs).catch(() => undefined);
    return value;
  }

  async delete(key: string): Promise<void> {
    await this.redis.client.del(PREFIX + key).catch(() => undefined);
  }

  /** true la primera vez que se pide en la ventana (para no repetir una acción barata). */
  async once(key: string, ttlMs: number): Promise<boolean> {
    return (await this.redis.client.set(PREFIX + key, '1', 'PX', ttlMs, 'NX').catch(() => 'OK')) === 'OK';
  }
}
