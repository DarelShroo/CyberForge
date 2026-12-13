import type { ThrottlerStorage } from '@nestjs/throttler';
import type { CounterService } from '../../cache/counter.service.js';

/** Adapta nuestros contadores a la interfaz de @nestjs/throttler. */
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly counters: CounterService) {}

  async increment(key: string, ttl: number, limit: number) {
    const { count, ttlMs } = await this.counters.hit(`throttle:${key}`, ttl);
    const seconds = Math.max(1, Math.ceil(ttlMs / 1000));
    const isBlocked = count > limit;
    return { totalHits: count, timeToExpire: seconds, isBlocked, timeToBlockExpire: isBlocked ? seconds : 0 };
  }
}
