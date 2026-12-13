import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service.js';

/** INCR + PEXPIRE atómicos: la ventana empieza con la primera petición. */
const SCRIPT = `
local n = redis.call('INCR', KEYS[1])
if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
return { n, redis.call('PTTL', KEYS[1]) }`;

export interface CounterHit {
  count: number;
  ttlMs: number;
}

/**
 * Contadores con ventana fija, compartidos en Redis: límites de peticiones y
 * de intentos de acceso. Si Redis no responde se cuenta en memoria: el límite
 * pasa a ser por proceso, pero no desaparece (dejar el acceso sin freno justo
 * cuando algo falla sería peor).
 */
@Injectable()
export class CounterService {
  private readonly local = new Map<string, { count: number; expiresAt: number }>();

  constructor(private readonly redis: RedisService) {}

  async hit(key: string, ttlMs: number): Promise<CounterHit> {
    try {
      const [count, left] = (await this.redis.client.eval(SCRIPT, 1, `cf:count:${key}`, ttlMs)) as [number, number];
      return { count, ttlMs: left > 0 ? left : ttlMs };
    } catch {
      return this.hitLocal(key, ttlMs);
    }
  }

  async clear(key: string): Promise<void> {
    this.local.delete(key);
    await this.redis.client.del(`cf:count:${key}`).catch(() => undefined);
  }

  private hitLocal(key: string, ttlMs: number): CounterHit {
    const now = Date.now();
    if (this.local.size > 10_000) for (const [k, v] of this.local) if (v.expiresAt <= now) this.local.delete(k);
    let hit = this.local.get(key);
    if (!hit || hit.expiresAt <= now) this.local.set(key, (hit = { count: 0, expiresAt: now + ttlMs }));
    hit.count += 1;
    return { count: hit.count, ttlMs: hit.expiresAt - now };
  }
}
