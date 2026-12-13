import { Injectable } from '@nestjs/common';
import { CounterService } from '../cache/counter.service.js';
import { sha256 } from '../common/crypto.js';

const WINDOW_MS = 15 * 60_000;
/** Intentos sobre una cuenta desde una misma IP. */
export const MAX_PER_ACCOUNT_AND_IP = 8;
/** Intentos sobre una cuenta desde cualquier IP (ataque distribuido). */
export const MAX_PER_ACCOUNT = 100;

/**
 * Freno a la fuerza bruta por cuenta, además del límite general por IP. El
 * límite estrecho cuenta cuenta+IP: así un compañero no puede dejar fuera a
 * otro equivocándose a propósito con su usuario.
 */
@Injectable()
export class LoginGuardService {
  constructor(private readonly counters: CounterService) {}

  private keys(identifier: string, ip: string) {
    const account = sha256(identifier).slice(0, 32);
    return { pair: `login:${account}:${ip}`, account: `login:${account}` };
  }

  /** Cuenta el intento ANTES de comprobarlo (los intentos en paralelo también suman). */
  async attempt(identifier: string, ip: string): Promise<{ allowed: boolean; firstBlock: boolean }> {
    const k = this.keys(identifier, ip);
    const [pair, account] = await Promise.all([
      this.counters.hit(k.pair, WINDOW_MS),
      this.counters.hit(k.account, WINDOW_MS),
    ]);
    return {
      allowed: pair.count <= MAX_PER_ACCOUNT_AND_IP && account.count <= MAX_PER_ACCOUNT,
      firstBlock: pair.count === MAX_PER_ACCOUNT_AND_IP + 1 || account.count === MAX_PER_ACCOUNT + 1,
    };
  }

  /** Acceso correcto: se perdonan los fallos de esa persona desde esa IP. */
  async succeeded(identifier: string, ip: string): Promise<void> {
    await this.counters.clear(this.keys(identifier, ip).pair);
  }
}
