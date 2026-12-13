import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const sha256 = (value: string | Buffer): string => createHash('sha256').update(value).digest('hex');
export const hmac = (secret: string, value: string): string => createHmac('sha256', secret).update(value).digest('hex');
/** 256 bits aleatorios en hexadecimal. */
export const randomToken = (): string => randomBytes(32).toString('hex');
export const TOKEN_RE = /^[a-f0-9]{64}$/;

/** Comparación en tiempo constante (los dos lados se resumen: no filtra ni la longitud). */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}
