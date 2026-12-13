import { afterAll, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import { API, PASSWORD, startApi, type TestApi } from '../support/harness.js';

/** Con los límites de verdad (menos el de intentos, que aquí se baja) y un proxy de confianza en la propia máquina. */
let api: TestApi;
beforeAll(async () => {
  api = await startApi({ TRUST_PROXY: '127.0.0.1', AUTH_RATE_LIMIT: '20', API_RATE_LIMIT: '40', IP_RATE_LIMIT: '200' });
}, 120_000);
afterAll(() => api.close());

const login = (username: string, password: string, ip: string) =>
  request(api.url).post(`${API}/auth/login`).set('X-Forwarded-For', ip).send({ username, password });

test('ocho fallos bloquean esa cuenta desde esa IP, pero no a su dueño desde la suya', async () => {
  await api.user('ana');
  const codes = [];
  for (let i = 0; i < 10; i++) codes.push((await login('ana', 'no es esta clave', '203.0.113.1')).status);
  expect(codes).toEqual([...Array<number>(8).fill(401), 429, 429]);
  // Ni con la contraseña buena: si no, el bloqueo serviría para confirmarla.
  expect((await login('ana', PASSWORD, '203.0.113.1')).body.code).toBe('TOO_MANY_ATTEMPTS');
  await login('ana', PASSWORD, '203.0.113.2').expect(200);
  const rows = await api.db.rows("SELECT ip FROM audit_events WHERE action = 'auth.lockout'");
  expect(rows).toEqual([{ ip: '203.0.113.1' }]);
});

test('una cuenta que no existe se bloquea igual: el bloqueo tampoco delata', async () => {
  const codes = [];
  for (let i = 0; i < 9; i++) codes.push((await login('fantasma', 'no es esta clave', '203.0.113.3')).status);
  expect(codes).toEqual([...Array<number>(8).fill(401), 429]);
});

test('probar una contraseña contra muchas cuentas choca con el límite por IP', async () => {
  const codes = [];
  for (let i = 0; i < 22; i++) codes.push((await login(`cuenta${i}`, 'Verano2026!!', '203.0.113.4')).status);
  expect(codes.filter((c) => c === 429)).toHaveLength(2);
});

test('el límite general es por persona', async () => {
  const [a, b] = [await api.user('intensa'), await api.user('tranquila')];
  const codes = [];
  for (let i = 0; i < 45; i++) codes.push((await a.get('/auth/me')).status);
  expect(codes).toContain(429);
  const blocked = await a.get('/auth/me').expect(429);
  expect(Number(Object.entries(blocked.headers).find(([k]) => k.startsWith('retry-after'))![1])).toBeGreaterThan(0);
  await b.get('/auth/me').expect(200);
});

test('si no llega por el proxy, X-Forwarded-For no sirve para cambiar de IP', async () => {
  const other = await startApi({ AUTH_RATE_LIMIT: '20' });
  try {
    const codes = [];
    for (let i = 0; i < 22; i++)
      codes.push(
        (
          await request(other.url)
            .post(`${API}/auth/login`)
            .set('X-Forwarded-For', `198.51.100.${i}`)
            .send({ username: `x${i}x`, password: 'Verano2026!!' })
        ).status,
      );
    expect(codes.slice(20)).toEqual([429, 429]);
  } finally {
    await other.close();
  }
});
