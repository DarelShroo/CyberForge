/**
 * Regla S1': los rechazos por CSRF o por permiso se anotan solo en los hitos 1, 10, 100, 1000… de cada clave
 * y ventana de 15 minutos, con el número de rechazo en metadata.count: nadie puede inundar la auditoría y
 * aun así se ve la magnitud. Clave: actor (o IP si no hay sesión) + motivo del CSRF ('origin' | 'token')
 * o permiso denegado. La petición se rechaza siempre con 403.
 *
 * Cambio de requisito autorizado: antes se anotaba solo el primer rechazo de cada ventana.
 */
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { Redis } from 'ioredis';
import request, { type Test } from 'supertest';
import { API, type Client, startApi, type TestApi, until } from '../support/harness.js';

let api: TestApi;
let redis: Redis;
beforeAll(async () => {
  // El proceso confía en 127.0.0.1 como proxy: así cada prueba elige la IP de origen con X-Forwarded-For.
  api = await startApi({ TRUST_PROXY: '127.0.0.1' });
  redis = new Redis(api.db.vars.REDIS_URL);
}, 120_000);
afterAll(async () => {
  await redis?.quit();
  await api?.close();
});

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
type Row = {
  actor_id: string | null;
  ip: string | null;
  reason: string | null;
  permission: string | null;
  count: unknown;
};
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
      `SELECT actor_id, ip, metadata->>'reason' AS reason, metadata->>'permission' AS permission,
              metadata->'count' AS count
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

/** Los números de rechazo anotados, de menor a mayor: en una ráfaga simultánea el orden de las filas no está fijado. */
const counts = (list: Row[]) => list.map((r) => r.count).sort((a, b) => Number(a) - Number(b));
/** «motivo o permiso → números anotados». */
const countsBy = (list: Row[], key: 'reason' | 'permission' | 'ip') =>
  Object.fromEntries([...new Set(list.map((r) => r[key]))].map((k) => [k, counts(list.filter((r) => r[key] === k))]));

/** Todas las respuestas son 403 con el código dado; devuelve las que no lo son, para verlas al fallar. */
const not403 = (responses: { status: number; body: { code?: string } }[], code: 'CSRF' | 'FORBIDDEN') =>
  responses.filter((r) => r.status !== 403 || r.body.code !== code).map((r) => `${r.status} ${r.body.code}`);

/** `n` peticiones en tandas simultáneas de 50. */
async function burst(n: number, send: () => Test) {
  const responses = [];
  for (let sent = 0; sent < n; sent += 50)
    responses.push(...(await Promise.all(Array.from({ length: Math.min(50, n - sent) }, () => send()))));
  return responses;
}

describe('CSRF: hitos 1, 10, 100… por ventana, actor y motivo', () => {
  test('20 rechazos en serie del mismo actor dejan los hitos 1 y 10, aunque cambie la ruta, y todos dan 403', async () => {
    const c = await api.user('serie');
    const responses = [];
    for (let i = 0; i < 20; i++)
      responses.push(
        await (i % 2
          ? raw(c, 'patch', '/auth/profile').send({ name: 'Cambiado' })
          : raw(c, 'post', '/progress/reset').send({ scope: 'all' })),
      );
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect(await byActor('auth.csrf', c)).toEqual(
      [1, 10].map((count) => expect.objectContaining({ actor_id: c.id, reason: 'token', count })),
    );
    expect((await c.get('/auth/me').expect(200)).body.name).toBe('serie');
  });

  test('30 rechazos simultáneos del mismo actor dejan los hitos 1 y 10', async () => {
    const c = await api.user('rafaga');
    const responses = await Promise.all(
      Array.from({ length: 30 }, () => raw(c, 'patch', '/auth/profile').send({ name: 'Cambiado' })),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect(counts(await byActor('auth.csrf', c))).toEqual([1, 10]);
  });

  test('el mismo actor con motivos distintos lleva una cuenta por motivo', async () => {
    const c = await api.user('motivos');
    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        i % 2
          ? raw(c, 'patch', '/auth/profile').send({ name: 'Cambiado' }) // sin token
          : raw(c, 'patch', '/auth/profile').set('X-CSRF-Token', c.csrf).set('Origin', EVIL).send({ name: 'Cambiado' }),
      ),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    // Diez rechazos, cinco por motivo: si se contaran juntos habría un hito 10.
    expect(countsBy(await byActor('auth.csrf', c), 'reason')).toEqual({ origin: [1], token: [1] });
  });

  test('actores distintos llevan cada uno su cuenta, también a la vez y desde la misma IP', async () => {
    const people = await Promise.all(['ines', 'jaime', 'kira'].map((n) => api.user(n)));
    const responses = await Promise.all(
      people.flatMap((c) => Array.from({ length: 10 }, () => raw(c, 'patch', '/auth/profile').send({ name: 'X' }))),
    );
    expect(not403(responses, 'CSRF')).toEqual([]);
    for (const c of people) expect([c.id, counts(await byActor('auth.csrf', c))]).toEqual([c.id, [1, 10]]);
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
    expect(counts(await byActor('auth.csrf', c))).toEqual([1, 10]);
  });

  test('sin sesión la clave es la IP: una cuenta por IP, aunque la ráfaga sea en serie y simultánea', async () => {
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
    expect(anon.map((r) => r.reason)).toEqual(anon.map(() => 'origin'));
    expect(countsBy(anon, 'ip')).toEqual({ '198.51.100.7': [1, 10], '198.51.100.8': [1, 10] });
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
    expect(await byActor('auth.csrf', c)).toEqual([expect.objectContaining({ reason: 'origin', count: 1 })]);
    expect(counts(await rows('auth.csrf', "actor_id IS NULL AND ip = '198.51.100.9'", []))).toEqual([1]);
  });

  test('límites: el 9.º no deja fila, el 10.º sí y el 11.º no', async () => {
    const c = await api.user('limites');
    const seen: Record<number, unknown[]> = {};
    for (let i = 1; i <= 11; i++) {
      await raw(c, 'patch', '/auth/profile').send({ name: 'X' }).expect(403);
      if (i === 1 || i >= 9) seen[i] = counts(await byActor('auth.csrf', c));
    }
    expect(seen).toEqual({ 1: [1], 9: [1], 10: [1, 10], 11: [1, 10] });
  });

  test('150 rechazos dejan los hitos 1, 10 y 100', async () => {
    const c = await api.user('tenaz');
    const responses = await burst(150, () => raw(c, 'patch', '/auth/profile').send({ name: 'X' }));
    expect(not403(responses, 'CSRF')).toEqual([]);
    expect(counts(await byActor('auth.csrf', c))).toEqual([1, 10, 100]);
  });
});

describe('access.denied: hitos 1, 10, 100… por ventana, actor y permiso', () => {
  test('18 rechazos en serie del mismo permiso, por rutas distintas, dejan los hitos 1 y 10 y todos dan 403', async () => {
    const c = await api.user('curiosa');
    const responses = [];
    for (let i = 0; i < 6; i++)
      for (const path of ['/admin/users', '/admin/ranking', `/admin/users/${c.id}`]) responses.push(await c.get(path));
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    expect(await byActor('access.denied', c)).toEqual(
      [1, 10].map((count) => expect.objectContaining({ actor_id: c.id, permission: 'users:read', count })),
    );
  });

  test('30 rechazos simultáneos del mismo permiso dejan los hitos 1 y 10', async () => {
    const c = await api.user('insistente');
    const responses = await Promise.all(Array.from({ length: 30 }, () => c.get('/admin/audit')));
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    expect(counts(await byActor('access.denied', c))).toEqual([1, 10]);
  });

  test('150 rechazos dejan los hitos 1, 10 y 100, y al llegar a 1000 también ese', async () => {
    const c = await api.user('incansable');
    const send = () => c.get('/admin/audit');
    expect(not403(await burst(150, send), 'FORBIDDEN')).toEqual([]);
    expect(counts(await byActor('access.denied', c))).toEqual([1, 10, 100]);
    expect(not403(await burst(850, send), 'FORBIDDEN')).toEqual([]);
    expect(counts(await byActor('access.denied', c))).toEqual([1, 10, 100, 1000]);
  }, 60_000);

  test('permisos distintos llevan una cuenta cada uno, aunque lleguen mezclados y a la vez', async () => {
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
    // Cinco rondas: diez rechazos en los permisos con dos rutas y cinco en los demás.
    expect(countsBy(await byActor('access.denied', c), 'permission')).toEqual({
      'audit:read': [1],
      'students:read': [1],
      'system:manage': [1, 10],
      'users:read': [1],
      'users:write': [1, 10],
    });
  });

  test('actores distintos con el mismo permiso llevan cada uno su cuenta, también un profesor', async () => {
    const people = [await api.user('lola'), await api.user('mario'), await api.user('profe', 'TEACHER')];
    const responses = await Promise.all(people.flatMap((c) => Array.from({ length: 10 }, () => c.get('/admin/users'))));
    expect(not403(responses, 'FORBIDDEN')).toEqual([]);
    for (const c of people) expect([c.id, counts(await byActor('access.denied', c))]).toEqual([c.id, [1, 10]]);
  });

  test('el rechazo por CSRF y el de permiso del mismo actor no se tapan entre sí', async () => {
    const c = await api.user('olga');
    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        i % 2 ? raw(c, 'post', '/admin/users').send({ username: 'intrusa' }) : c.get('/admin/users'),
      ),
    );
    expect(responses.map((r) => r.status)).toEqual(Array(10).fill(403));
    // Diez rechazos, cinco de cada tipo: una cuenta común habría dejado un hito 10.
    expect(counts(await byActor('auth.csrf', c))).toEqual([1]);
    expect(counts(await byActor('access.denied', c))).toEqual([1]);
  });
});

describe('la ventana caduca a los 15 minutos', () => {
  const WINDOW_MS = 15 * 60_000;
  /** La única clave de Redis con la cuenta de rechazos de ese actor o IP. */
  async function keyOf(who: string): Promise<string> {
    const keys = (await redis.keys('cf:count:denied:*')).filter((k) => k.includes(who));
    expect(keys).toHaveLength(1);
    return keys[0]!;
  }
  const IP = '198.51.100.77';
  type Case = { who: string; deny: () => Test; read: () => Promise<Row[]> };
  const cases: Record<string, () => Case | Promise<Case>> = {
    'permiso, por actor': async () => {
      const c = await api.user('caduca-permiso');
      return { who: c.id, deny: () => c.get('/admin/audit'), read: () => byActor('access.denied', c) };
    },
    'CSRF, por actor': async () => {
      const c = await api.user('caduca-csrf');
      return {
        who: c.id,
        deny: () => raw(c, 'patch', '/auth/profile').send({ name: 'X' }),
        read: () => byActor('auth.csrf', c),
      };
    },
    'CSRF, por IP sin sesión': () => ({
      who: IP,
      deny: () => raw(null, 'post', '/auth/login').set('Origin', EVIL).set('X-Forwarded-For', IP).send({}),
      read: () => rows('auth.csrf', 'actor_id IS NULL AND ip = $2', [IP]),
    }),
  };

  test.each(Object.keys(cases))(
    '%s: la clave lleva caducidad, insistir no la alarga y sin ella la cuenta vuelve a 1',
    async (name) => {
      const { who, deny, read } = await cases[name]!();
      await deny().expect(403);
      const key = await keyOf(who);
      const ttl = await redis.pttl(key);
      expect(ttl).toBeGreaterThan(0); // -1 sería una clave que no caduca nunca
      expect(ttl).toBeLessThanOrEqual(WINDOW_MS);
      expect(ttl).toBeGreaterThan(WINDOW_MS - 60_000); // y la ventana es de 15 minutos, no de unos segundos

      // Ventana fija: si cada rechazo la renovara, quien insiste no volvería a dejar rastro.
      await redis.pexpire(key, 60_000);
      await deny().expect(403);
      expect(await redis.pttl(key)).toBeLessThanOrEqual(60_000);
      expect(counts(await read())).toEqual([1]);

      expect(await redis.del(key)).toBe(1);
      await deny().expect(403);
      expect(await redis.pttl(await keyOf(who))).toBeGreaterThan(0);
      expect(counts(await read())).toEqual([1, 1]);
    },
  );
});
