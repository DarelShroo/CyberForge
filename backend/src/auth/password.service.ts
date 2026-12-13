import { scrypt, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { badRequest } from '../common/errors.js';

/** Parámetros recomendados por OWASP para Argon2id (19 MiB, 2 pasadas, 1 hilo). */
const ARGON2 = { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 200;

/** Contraseñas de 10 o más caracteres que aparecen en cabeza de cualquier diccionario. */
const COMMON = new Set([
  '1234567890',
  '12345678910',
  '0123456789',
  '0987654321',
  '1111111111',
  '123123123123',
  '1q2w3e4r5t',
  '1qaz2wsx3edc',
  'qwertyuiop',
  'qwerty12345',
  'qwerty123456',
  'asdfghjkl1',
  'password12',
  'password123',
  'password1234',
  'passw0rd123',
  'iloveyou123',
  'administrator',
  'admin12345',
  'admin123456',
  'administrador',
  'contraseña',
  'contrasena',
  'contraseña1',
  'contrasena1',
  'contraseña123',
  'contrasena123',
  'ciberseguridad',
  'cyberforge',
  'cyberforge1',
  'cyberforge123',
  'bienvenido1',
  'changeme123',
  'letmein1234',
  'welcome1234',
  'abcdefghij',
  'abc1234567',
  'abcd123456',
  'a123456789',
  '123456789a',
]);

@Injectable()
export class PasswordService {
  /** Hash de una contraseña que nadie conoce: iguala el coste cuando el usuario no existe. */
  private readonly decoy = argon2.hash('cyberforge-decoy-password', ARGON2);

  /** Reglas para contraseñas NUEVAS (las existentes siguen valiendo al entrar). */
  assertAcceptable(password: string, username: string): void {
    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      throw badRequest(`La contraseña debe tener entre ${PASSWORD_MIN} y ${PASSWORD_MAX} caracteres.`);
    }
    const lower = password.toLowerCase();
    if (lower.includes(username.toLowerCase()))
      throw badRequest('La contraseña no puede contener el nombre de usuario.');
    if (COMMON.has(lower) || new Set(lower).size < 4)
      throw badRequest('Esa contraseña es demasiado fácil de adivinar. Elige otra.');
  }

  hash(password: string): Promise<string> {
    return argon2.hash(password, ARGON2);
  }

  /**
   * Comprueba la contraseña. `stored` nulo (no existe la cuenta) hace el mismo
   * trabajo y devuelve false. `rehash` indica que el hash es del formato
   * anterior (scrypt) o de parámetros antiguos y conviene actualizarlo.
   */
  async verify(stored: string | null, password: string): Promise<{ ok: boolean; rehash: boolean }> {
    const candidate = password.slice(0, PASSWORD_MAX);
    if (stored?.startsWith('scrypt$')) return { ok: await verifyScrypt(stored, candidate), rehash: true };
    const ok = await argon2.verify(stored ?? (await this.decoy), candidate);
    return { ok: ok && stored !== null, rehash: stored !== null && argon2.needsRehash(stored, ARGON2) };
  }
}

const SCRYPT_RE = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([a-f0-9]+)\$([a-f0-9]+)$/;

/** Formato de la versión anterior: scrypt$N$r$p$<sal hex>$<hash hex> (la sal se usó como texto). */
export function verifyScrypt(stored: string, password: string): Promise<boolean> {
  const m = SCRYPT_RE.exec(stored);
  if (!m) return Promise.resolve(false);
  const [N, r, p] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const expected = Buffer.from(m[5]!, 'hex');
  return new Promise((resolve, reject) => {
    scrypt(password, m[4]!, expected.length, { N, r, p, maxmem: 256 * N * r }, (err, key) =>
      err ? reject(err) : resolve(timingSafeEqual(key, expected)),
    );
  });
}
