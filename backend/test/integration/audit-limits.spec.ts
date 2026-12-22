/**
 * Regla S1: un rechazo por CSRF o por permiso se anota solo la primera vez en cada ventana de 15 minutos
 * por clave, para que nadie pueda inundar la auditoría. Clave: actor (o IP si no hay sesión) + motivo del
 * CSRF ('origin' | 'token') o permiso denegado. La petición se rechaza siempre con 403.
 *
 * Sin control del reloj, aquí no se prueba el paso de la ventana (ver informe).
 */
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import request, { type Test } from 'supertest';
import { API, type Client, startApi, type TestApi, until } from '../support/harness.js';

let api: TestApi;
beforeAll(async () => {
  // El proceso confía en 127.0.0.1 como proxy: así cada prueba elige la IP de origen con X-Forwarded-For.
  api = await startApi({ TRUST_PROXY: '127.0.0.1' });
}, 120_000);
afterAll(() => api.close());

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
type Row = { actor_id: string | null; ip: string | null; reason: string | null; permission: string | null };
const EVIL = 'https://evil.test';

/** Petición con la cookie de la sesión pero sin el token CSRF, salvo que se añada. */
const raw = (c: Client | null, method: Method, path: string): Test => {
  const t = request(api.url)[method](API + path);
  if (c?.cookie) void t.set('Cookie', c.cookie);
  return t;
};

/**
 * Filas de un tipo de evento, cuando dejan de cambiar: si la anotación se hiciera en segundo plano,
 * una fila de más llegaría después de la respuesta y la prueba debe verla.
 */
async function rows(action: 'auth.csrf' | 'access.denied', where: string, params: unknown[]): Promise<Row[]> {
  const read = () =>
    api.db.rows<Row>(
      `SELECT actor_id, ip, metadata->>'reason' AS reason, metadata->>'permission' AS permission
         FROM audit_events WHERE action = $1 AND ${where} ORDER BY id`,
      [action, ...params],
    );
  let last = JSON.stringify(await read());
  return until(async () => {
    await new Promise((r) => setTimeout(r, 300));
    const now = await read();
    const same = JSON.stringify(now) === last;
    last = JSON.stringify(now);
    return same && now;
  }, 10_000);
}
const byActor = (action: 'auth.csrf' | 'access.denied', c: Client) => rows(action, 'actor_id = $2', [c.id]);

/** Todas las respuestas son 403 con el código dado; devuelve las que no lo son, para verlas al fallar. */
const not403 = (responses: { status: number; body: { code?: string } }[], code: 'CSRF' | 'FORBIDDEN') =>
  responses.filter((r) => r.status !== 403 || r.body.code !== code).map((r) => `${r.status} ${r.body.code}`);

describe('CSRF: una fila por ventana, actor y motivo', () => {
  test('una ráfaga en serie del mismo actor deja una sola fila, aunque cambie la ruta, y todas se rechazan', async () => {
    const c = await api.user('serie');
    const responses = [];
    for (let i = 0; i < 20; i++)
      responses.push(
        await (i % 2
          ? raw(c, 'patch', '/auth/profile').send({ name: 'Cambiado' })
          : raw(c, 'post', '/progress/reset').send({ scope: 'all' })),
      );
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect(await byActor('auth.csrf', c)).toEqual([expect.objectContaining({ actor_id: c.id, reason: 'token' })]);
    expect((await c.get('/auth/me').expect(200)).body.name).toBe('serie');
  });

  test('una ráfaga simultánea del mismo actor deja una sola fila', async () => {
    const c = await api.user('rafaga');
    const responses = await Promise.all(
      Array.from({ length: 30 }, () => raw(c, 'patch', '/auth/profile').send({ name: 'Cambiado' })),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect(await byActor('auth.csrf', c)).toHaveLength(1);
  });

  test('el mismo actor con motivos distintos deja una fila por motivo', async () => {
    const c = await api.user('motivos');
    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        i % 2
          ? raw(c, 'patch', '/auth/profile').send({ name: 'Cambiado' }) // sin token
          : raw(c, 'patch', '/auth/profile').set('X-CSRF-Token', c.csrf).set('Origin', EVIL).send({ name: 'Cambiado' }),
      ),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect((await byActor('auth.csrf', c)).map((r) => r.reason).sort()).toEqual(['origin', 'token']);
  });

  test('actores distintos dejan cada uno la suya, también a la vez y desde la misma IP', async () => {
    const people = await Promise.all(['ines', 'jaime', 'kira'].map((n) => api.user(n)));
    const responses = await Promise.all(
      people.flatMap((c) => Array.from({ length: 10 }, () => raw(c, 'patch', '/auth/profile').send({ name: 'X' }))),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    for (const c of people) expect([c.id, (await byActor('auth.csrf', c)).length]).toEqual([c.id, 1]);
  });

  test('con sesión la clave es el actor, aunque cambie la IP de origen', async () => {
    const c = await api.user('viajera');
    const responses = await Promise.all(
      Array.from({ length: 12 }, (_, i) =>
        raw(c, 'patch', '/auth/profile')
          .set('X-Forwarded-For', `203.0.113.${i + 1}`)
          .send({ name: 'X' }),
      ),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect(await byActor('auth.csrf', c)).toHaveLength(1);
  });

  test('sin sesión la clave es la IP: una fila por IP, aunque la ráfaga sea en serie y simultánea', async () => {
    const anonymous = (ip: string, i: number) =>
      raw(null, 'post', i % 2 ? '/auth/login' : '/auth/register')
        .set('Origin', EVIL)
        .set('X-Forwarded-For', ip)
        .send({ username: `nadie${i}`, password: 'frase larga de nadie' });
    const responses = [];
    for (let i = 0; i < 10; i++) responses.push(await anonymous('198.51.100.7', i));
    responses.push(...(await Promise.all(Array.from({ length: 20 }, (_, i) => anonymous('198.51.100.7', i)))));
    responses.push(...(await Promise.all(Array.from({ length: 10 }, (_, i) => anonymous('198.51.100.8', i)))));
    expect(not403(responses, 'CSRF')).toEqual([]);

    const anon = await rows('auth.csrf', "actor_id IS NULL AND ip LIKE '198.51.100.%'", []);
    expect(anon.map((r) => `${r.ip} ${r.reason}`).sort()).toEqual(['198.51.100.7 origin', '198.51.100.8 origin']);
  });

  test('la fila de una IP sin sesión no tapa la de quien tiene sesión desde esa misma IP', async () => {
    await raw(null, 'post', '/auth/login').set('Origin', EVIL).set('X-Forwarded-For', '198.51.100.9').send({});
    const c = await api.user('vecina');
    await raw(c, 'patch', '/auth/profile')
      .set('X-CSRF-Token', c.csrf)
      .set('Origin', EVIL)
      .set('X-Forwarded-For', '198.51.100.9')
      .send({ name: 'X' })
      .expect(403);
    expect(await byActor('auth.csrf', c)).toEqual([expect.objectContaining({ reason: 'origin' })]);
    expect(await rows('auth.csrf', "actor_id IS NULL AND ip = '198.51.100.9'", [])).toHaveLength(1);
  });
});

describe('access.denied: una fila por ventana, actor y permiso', () => {
  test('una ráfaga en serie del mismo permiso, por rutas distintas, deja una sola fila y todas se rechazan', async () => {
    const c = await api.user('curiosa');
    const responses = [];
    for (let i = 0; i < 6; i++)
      for (const path of ['/admin/users', '/admin/ranking', `/admin/users/${c.id}`]) responses.push(await c.get(path));
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    expect(await byActor('access.denied', c)).toEqual([
      expect.objectContaining({ actor_id: c.id, permission: 'users:read' }),
    ]);
  });

  test('una ráfaga simultánea del mismo permiso deja una sola fila', async () => {
    const c = await api.user('insistente');
    const responses = await Promise.all(Array.from({ length: 30 }, () => c.get('/admin/audit')));
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    expect(await byActor('access.denied', c)).toHaveLength(1);
  });

  test('permisos distintos dejan una fila cada uno, aunque lleguen mezclados y a la vez', async () => {
    const c = await api.user('exploradora');
    const attempts = () => [
      c.get('/admin/users'), // users:read
      c.post('/admin/users', { username: 'intrusa' }), // users:write
      c.delete(`/admin/users/${c.id}/sessions`), // users:write
      c.get('/admin/audit'), // audit:read
      c.get('/admin/queues'), // system:manage
      c.post('/admin/content/sync'), // system:manage
      c.get('/teaching/students'), // students:read
    ];
    const responses = await Promise.all(Array.from({ length: 5 }, attempts).flat());
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    expect((await byActor('access.denied', c)).map((r) => r.permission).sort()).toEqual([
      'audit:read',
      'students:read',
      'system:manage',
      'users:read',
      'users:write',
    ]);
  });

  test('actores distintos con el mismo permiso dejan cada uno la suya, también un profesor', async () => {
    const people = [await api.user('lola'), await api.user('mario'), await api.user('profe', 'TEACHER')];
    const responses = await Promise.all(people.flatMap((c) => Array.from({ length: 10 }, () => c.get('/admin/users'))));
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    for (const c of people) expect([c.id, (await byActor('access.denied', c)).length]).toEqual([c.id, 1]);
  });

  test('el rechazo por CSRF y el de permiso del mismo actor no se tapan entre sí', async () => {
    const c = await api.user('olga');
    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        i % 2 ? raw(c, 'post', '/admin/users').send({ username: 'intrusa' }) : c.get('/admin/users'),
      ),
    );
    expect(responses.map((r) => r.status)).toEqual(Array(10).fill(403));
    expect(await byActor('auth.csrf', c)).toHaveLength(1);
    expect(await byActor('access.denied', c)).toHaveLength(1);
  });
});
