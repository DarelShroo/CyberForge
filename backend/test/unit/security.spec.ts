import type { Socket } from 'node:net';
import { randomBytes, scryptSync } from 'node:crypto';
import { describe, expect, test } from '@jest/globals';
import { PasswordService, verifyScrypt } from '../../src/auth/password.service.js';
import { safeEqual } from '../../src/common/crypto.js';
import { isFromLab } from '../../src/common/lab-network.js';
import { PERMISSIONS, roleHas } from '../../src/common/permissions.js';
import type { AppConfig } from '../../src/config/app-config.js';
import { LabRunnerClient } from '../../src/laboratories/lab-clients.js';

describe('contraseñas', () => {
  const passwords = new PasswordService();

  test('Argon2id con sal: dos hashes de la misma contraseña son distintos y ambos valen', async () => {
    const [a, b] = await Promise.all([passwords.hash('una clave larga'), passwords.hash('una clave larga')]);
    expect(a).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(a).not.toBe(b);
    expect(await passwords.verify(a, 'una clave larga')).toEqual({ ok: true, rehash: false });
    expect((await passwords.verify(b, 'otra clave larga')).ok).toBe(false);
  });

  test('sin cuenta nunca es correcta, ni siquiera con la contraseña señuelo', async () => {
    expect(await passwords.verify(null, 'cyberforge-decoy-password')).toEqual({ ok: false, rehash: false });
  });

  test('los hashes scrypt de la versión anterior valen y piden actualizarse', async () => {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync('clave-antigua', salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
    const stored = `scrypt$16384$8$1$${salt}$${hash}`;
    expect(await passwords.verify(stored, 'clave-antigua')).toEqual({ ok: true, rehash: true });
    expect((await passwords.verify(stored, 'clave-nueva')).ok).toBe(false);
    expect(await verifyScrypt('scrypt$roto', 'x')).toBe(false);
  });

  test.each([
    ['corta', 'corta', /entre 10 y 200/],
    ['larguísima', 'a1b2'.repeat(60), /entre 10 y 200/],
    ['con el usuario', 'soy-BEA-y-entro', /nombre de usuario/],
    ['de diccionario', 'Password1234', /fácil/],
    ['repetitiva', 'ababababababab', /fácil/],
  ])('rechaza una contraseña %s', (_, password, reason) => {
    expect(() => passwords.assertAcceptable(password, 'bea')).toThrow(reason);
  });
});

describe('permisos', () => {
  test('cada rol tiene exactamente los suyos', () => {
    const granted = (role: 'STUDENT' | 'TEACHER' | 'ADMIN') => PERMISSIONS.filter((p) => roleHas(role, p));
    expect(granted('STUDENT')).toEqual(['learn']);
    expect(granted('TEACHER')).toEqual(['learn', 'students:read']);
    expect(granted('ADMIN')).toEqual([...PERMISSIONS]);
  });
});

describe('red de laboratorio', () => {
  const socket = (remoteAddress: string, localAddress = '172.20.0.2') => ({ remoteAddress, localAddress }) as Socket;

  test('reconoce conexiones de una máquina, también con IP de origen falsa', () => {
    expect(isFromLab(socket('10.213.4.2'), '10.213')).toBe(true);
    expect(isFromLab(socket('::ffff:10.213.4.2'), '10.213')).toBe(true);
    expect(isFromLab(socket('8.8.8.8', '10.213.4.3'), '10.213')).toBe(true);
    expect(isFromLab(socket('10.21.3.2'), '10.213')).toBe(false);
    expect(isFromLab(socket('172.20.0.1'), '10.213')).toBe(false);
  });

  test('el identificador de una máquina no puede llevar a otra ruta del gestor', () => {
    const runner = new LabRunnerClient({ labManagerUrl: 'unix:/no-existe', labManagerToken: '' } as AppConfig);
    for (const id of ['evil.test/x', '../labs', 'lab-0a1b2c3d4e5f6071/../x', '', 'lab-0A1B2C3D4E5F6071'])
      expect(() => runner.agent('a', id)).toThrow();
    expect(() => runner.agent('a', 'lab-0a1b2c3d4e5f6071')).not.toThrow();
  });
});

test('safeEqual compara por contenido, también con longitudes distintas', () => {
  expect(safeEqual('abc', 'abc')).toBe(true);
  expect(safeEqual('abc', 'abd')).toBe(false);
  expect(safeEqual('abc', 'abcd')).toBe(false);
});
