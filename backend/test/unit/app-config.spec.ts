import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from '@jest/globals';
import { AppConfig, parseTrustProxy } from '../../src/config/app-config.js';

const base = {
  NODE_ENV: 'production',
  PUBLIC_URL: 'https://cf.example.test',
  DATABASE_URL: 'postgresql://a:b@h/d',
  REDIS_URL: 'redis://h',
  APP_SECRET: 's'.repeat(32),
  METRICS_TOKEN: 'm'.repeat(32),
};
const config = (env: Record<string, string | undefined> = {}) => new AppConfig({ ...base, ...env });

describe('configuración', () => {
  test('en producción exige https salvo en la propia máquina', () => {
    expect(config().secure).toBe(true);
    expect(config({ PUBLIC_URL: 'http://127.0.0.1:8080' }).secure).toBe(false);
    expect(() => config({ PUBLIC_URL: 'http://cf.example.test' })).toThrow(/https/);
  });

  test.each(['DATABASE_URL', 'REDIS_URL', 'APP_SECRET', 'METRICS_TOKEN'])('sin %s no arranca', (name) => {
    expect(() => config({ [name]: undefined })).toThrow(new RegExp(name));
  });

  test('rechaza secretos cortos, y el mensaje no los repite', () => {
    const attempt = () => config({ APP_SECRET: 'corto-y-secreto' });
    expect(attempt).toThrow(/32 caracteres/);
    expect(attempt).not.toThrow(/corto-y-secreto/);
  });

  test('valores peligrosos o mal escritos detienen el arranque', () => {
    expect(() => config({ MAIL_TRANSPORT: 'log' })).toThrow(/producción/);
    expect(() => config({ MAIL_TRANSPORT: 'smtp' })).toThrow(/SMTP_URL/);
    expect(() => config({ REGISTRATION: 'quizá' })).toThrow(/REGISTRATION/);
    expect(() => config({ API_RATE_LIMIT: '0' })).toThrow(/API_RATE_LIMIT/);
    expect(() => config({ LAB_POOL: '10' })).toThrow(/LAB_POOL/);
  });

  test('Swagger y correo quedan desactivados por defecto en producción', () => {
    expect(config().swagger).toBe(false);
    expect(config({ NODE_ENV: 'development' }).swagger).toBe(true);
    expect(config().mailEnabled).toBe(false);
  });

  test('en local valen localhost y 127.0.0.1; en público, solo la dirección configurada', () => {
    expect([...config({ PUBLIC_URL: 'http://127.0.0.1:8080' }).allowedOrigins].sort()).toEqual([
      'http://127.0.0.1:8080',
      'http://[::1]:8080',
      'http://localhost:8080',
    ]);
    expect([...config({ CORS_ORIGINS: 'https://otra.test/ruta' }).allowedOrigins]).toEqual([
      'https://cf.example.test',
      'https://otra.test',
    ]);
  });

  test('admite secretos en fichero', () => {
    const file = join(mkdtempSync(join(tmpdir(), 'cf-test-')), 'secret');
    writeFileSync(file, `${'f'.repeat(40)}\n`);
    expect(config({ APP_SECRET: undefined, APP_SECRET_FILE: file }).appSecret).toBe('f'.repeat(40));
  });

  test('trust proxy: solo direcciones concretas', () => {
    expect(parseTrustProxy(undefined)).toEqual([]);
    expect(parseTrustProxy('192.168.1.5, 172.16.0.0/12,loopback')).toEqual([
      '192.168.1.5',
      '172.16.0.0/12',
      'loopback',
    ]);
    for (const bad of ['true', '1', '*', '0.0.0.0/0', '10.0.0.0/4', 'proxy.local', '10.0.0.1/24/1'])
      expect(() => parseTrustProxy(bad)).toThrow(/TRUST_PROXY/);
  });
});
