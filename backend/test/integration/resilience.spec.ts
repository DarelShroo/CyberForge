import { afterAll, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import { createConnection, createServer, type Server, type Socket } from 'node:net';
import { freePort, PASSWORD, startApi, type TestApi, until } from '../support/harness.js';

/** Un intermediario TCP delante de Redis permite «apagarlo» sin afectar a nadie más. */
let api: TestApi;
let proxy: Server;
let port: number;
const sockets = new Set<Socket>();
const target = new URL(process.env.TEST_REDIS_URL!);
const openProxy = () =>
  new Promise<void>((resolve) => {
    proxy = createServer((client) => {
      const upstream = createConnection(Number(target.port), target.hostname);
      for (const s of [client, upstream]) {
        sockets.add(s);
        s.on('error', () => undefined);
        s.on('close', () => [client, upstream].forEach((x) => x.destroy()));
      }
      client.pipe(upstream).pipe(client);
    }).listen(port, '127.0.0.1', resolve);
  });
const closeProxy = () => {
  for (const s of sockets) s.destroy();
  return new Promise((resolve) => proxy.close(resolve));
};

beforeAll(async () => {
  port = await freePort();
  await openProxy();
  api = await startApi({ REDIS_URL: `redis://:${target.password}@127.0.0.1:${port}`, MAIL_TRANSPORT: 'log' });
}, 120_000);
afterAll(async () => {
  await api.close();
  await closeProxy();
});

test('sin Redis se puede seguir estudiando y entrando, y el freno a la fuerza bruta no desaparece', async () => {
  const c = await api.user('ana');
  await closeProxy();
  expect((await request(api.url).get('/health/ready').expect(200)).body).toMatchObject({
    status: 'degraded',
    checks: { redis: 'down' },
  });
  await c.get('/subjects').expect(200);
  await c
    .post('/subjects/network-system-hardening/topics/linux-service-hardening/sections/introduccion/read')
    .expect(200);
  await api.client().login('ana');
  // Pedir un correo no falla: se registra el problema y se puede volver a pedir.
  await api.client().post('/auth/password/forgot', { identifier: 'ana' }).expect(202);
  const codes = [];
  for (let i = 0; i < 9; i++)
    codes.push((await api.client().post('/auth/login', { username: 'ana', password: 'no es' })).status);
  expect(codes.at(-1)).toBe(429);

  await openProxy();
  await until(async () => (await request(api.url).get('/health/ready')).body.status === 'ok', 20_000);
  await c.get('/auth/me').expect(200);
});

test('sin PostgreSQL responde 503/500 sin detalles y se recupera sola', async () => {
  const name = new URL(api.db.vars.DATABASE_URL).pathname.slice(1);
  const c = await api.user('bea');
  // Se cortan las conexiones abiertas, como en un reinicio del servidor.
  await api.db.rows(
    'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()',
    [name],
  );
  const res = await c.get('/auth/me');
  expect(res.text).not.toMatch(/terminat|prisma|postgres/i);
  await until(async () => (await c.get('/auth/me')).status === 200);
  await api.client().post('/auth/login', { username: 'bea', password: PASSWORD }).expect(200);
});
