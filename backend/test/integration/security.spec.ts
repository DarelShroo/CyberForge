import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import pg from 'pg';
import request from 'supertest';
import { API, type Client, PASSWORD, startApi, type TestApi } from '../support/harness.js';

const SID = 'network-system-hardening';
const TID = 'linux-service-hardening';
const UNKNOWN = '00000000-0000-4000-8000-000000000000';

let api: TestApi;
let ana: Client;
let bea: Client;
let teacher: Client;
let admin: Client;
beforeAll(async () => {
  api = await startApi();
  ana = await api.user('ana');
  bea = await api.user('bea');
  teacher = await api.user('profe', 'TEACHER');
  admin = await api.user('jefa', 'ADMIN');
}, 120_000);
afterAll(() => api.close());

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
/** Todas las rutas de la API, tomadas de su propia documentación: una ruta nueva entra sola en estas pruebas. */
let routes: { method: Method; path: string }[];
beforeAll(async () => {
  const { paths } = (await (await fetch(`${api.url}/api/docs-json`)).json()) as { paths: Record<string, object> };
  routes = Object.entries(paths)
    .filter(([path]) => path.startsWith(API))
    .flatMap(([path, methods]) => Object.keys(methods).map((method) => ({ method: method as Method, path })));
});
const fill = (path: string) =>
  path.replace(/\{(\w+)\}/g, (_, name: string) => (/^id$|Id$/.test(name) ? UNKNOWN : 'mail'));

describe('sin sesión', () => {
  const PUBLIC = [
    'get /auth/status',
    'post /auth/register',
    'post /auth/login',
    'post /auth/logout',
    'post /auth/password/forgot',
    'post /auth/password/reset',
    'post /auth/email/verify',
  ];

  test('toda la API responde 401 salvo la lista cerrada de rutas públicas', async () => {
    expect(routes.length).toBeGreaterThan(50);
    const open = [];
    for (const { method, path } of routes) {
      const res = await request(api.url)[method](fill(path));
      if (res.status !== 401) open.push(`${method} ${path.slice(API.length)}`);
    }
    expect(open.sort()).toEqual([...PUBLIC].sort());
  });

  test('una cookie inventada o manipulada no vale', async () => {
    const c = api.client();
    for (const cookie of [`cf_session=${'a'.repeat(64)}`, 'cf_session=1', "cf_session=' OR 1=1 --", 'cf_session=']) {
      c.cookie = cookie;
      await c.get('/progress').expect(401);
    }
  });
});

describe('roles', () => {
  const protectedRoutes = () => routes.filter((r) => /\/(admin|teaching)\//.test(`${r.path}/`));

  test('un alumno no entra en ninguna ruta de administración ni de profesorado', async () => {
    expect(protectedRoutes().length).toBeGreaterThan(14);
    for (const { method, path } of protectedRoutes()) {
      const res = await request(api.url)[method](fill(path)).set('Cookie', ana.cookie).set('X-CSRF-Token', ana.csrf);
      expect([`${method} ${path}`, res.status]).toEqual([`${method} ${path}`, 403]);
    }
    const [{ n }] = (await api.db.rows<{ n: number }>(
      "SELECT count(*)::int AS n FROM audit_events WHERE action = 'access.denied' AND actor_id = $1",
      [ana.id],
    )) as [{ n: number }];
    expect(n).toBe(protectedRoutes().length);
  });

  test('un profesor consulta al alumnado, pero no administra', async () => {
    const { body } = await teacher.get('/teaching/students').expect(200);
    expect(body.items.map((s: { username: string }) => s.username).sort()).toEqual(['ana', 'bea']);
    await teacher.get(`/teaching/students/${ana.id}/progress`).expect(200);
    await teacher.get(`/teaching/students/${admin.id}/progress`).expect(404);
    for (const path of ['/admin/users', '/admin/ranking', '/admin/audit', '/admin/queues'])
      await teacher.get(path).expect(403);
    await teacher.patch(`/admin/users/${teacher.id}`, { role: 'ADMIN' }).expect(403);
  });

  test('nadie se asigna un rol: ni al registrarse, ni en el perfil, ni siquiera un administrador a sí mismo', async () => {
    const c = api.client();
    for (const extra of [{ role: 'ADMIN' }, { status: 'ACTIVE' }, { isAdmin: true }, { id: UNKNOWN }])
      await c.post('/auth/register', { username: 'listillo', password: PASSWORD, ...extra }).expect(400);
    await ana.patch('/auth/profile', { name: 'Ana', role: 'ADMIN' }).expect(400);
    await admin.patch(`/admin/users/${admin.id}`, { role: 'STUDENT' }).expect(400);
    expect(await api.db.rows("SELECT username FROM users WHERE role = 'ADMIN'")).toEqual([{ username: 'jefa' }]);
  });

  test('quitar el rol tiene efecto inmediato sobre las sesiones abiertas', async () => {
    const temp = await api.user('temporal', 'ADMIN');
    await temp.get('/admin/users').expect(200);
    await admin.patch(`/admin/users/${temp.id}`, { role: 'STUDENT' }).expect(200);
    await temp.get('/admin/users').expect(401);
    await temp.login('temporal');
    await temp.get('/admin/users').expect(403);
  });
});

describe('datos ajenos', () => {
  const topic = `/subjects/${SID}/topics/${TID}`;

  test('lo que hace un alumno no se ve ni se altera desde otro', async () => {
    await ana.post(`${topic}/sections/introduccion/read`).expect(200);
    await ana.put('/concepts/cve/favorite', { favorite: true }).expect(200);
    expect((await ana.get(topic)).body.progress.sectionsReadIds ?? (await ana.get(topic)).body.progress).toBeTruthy();

    const read = async (c: Client) => JSON.stringify((await c.get('/progress').expect(200)).body);
    const before = await read(ana);
    expect((await bea.get('/concepts').expect(200)).body.favorites).toEqual([]);
    await bea.post('/progress/reset', { scope: 'all' }).expect(200);
    expect(await read(ana)).toBe(before);
    const [row] = await api.db.rows('SELECT count(*)::int AS n FROM section_reads WHERE user_id = $1', [bea.id]);
    expect(row).toEqual({ n: 0 });
  });

  test('el identificador de otra persona en la petición no sirve de nada', async () => {
    await bea.get(`/progress?userId=${ana.id}`).expect(200);
    await bea.post('/progress/reset', { scope: 'all', userId: ana.id }).expect(400);
    await bea.post(`${topic}/sections/introduccion/read`, {}).set('X-User-Id', ana.id).expect(200);
    const rows = await api.db.rows('SELECT DISTINCT user_id FROM section_reads');
    expect(rows).toHaveLength(2);
  });

  test('no se puede cerrar la sesión de otra persona', async () => {
    const [session] = (await ana.get('/auth/sessions')).body as { id: string }[];
    await bea.delete(`/auth/sessions/${session!.id}`).expect(404);
    await ana.get('/auth/me').expect(200);
  });

  test('no se puede entregar el intento de otra persona', async () => {
    const path = `${topic}/assessment`;
    const { id } = (await ana.post(`${path}/attempt`).expect(200)).body.attempt;
    await bea.post(path, { attemptId: id, answers: {} }).expect(409);
    await bea.post(`${path}/attempt`).expect(200);
    await bea.post(path, { attemptId: id, answers: {} }).expect(409);
    expect((await ana.get(path)).body).toMatchObject({ hasPending: true, attempts: [] });
  });
});

describe('CSRF y orígenes', () => {
  const write = (c: Client) => request(api.url).patch(`${API}/auth/profile`).set('Cookie', c.cookie);
  const body = { name: 'Cambiado' };

  test('sin el token, con uno ajeno o con uno inventado no se modifica nada', async () => {
    expect((await write(ana).send(body).expect(403)).body.code).toBe('CSRF');
    await write(ana).set('X-CSRF-Token', bea.csrf).send(body).expect(403);
    await write(ana).set('X-CSRF-Token', 'a'.repeat(64)).send(body).expect(403);
    expect((await ana.get('/auth/me')).body.name).toBe('ana');
    await write(ana).set('X-CSRF-Token', ana.csrf).send({ name: 'ana' }).expect(200);
  });

  test('desde otro origen se rechaza aunque el token sea bueno, también el acceso', async () => {
    for (const [header, value] of [
      ['Origin', 'https://evil.test'],
      ['Origin', 'null'],
      ['Sec-Fetch-Site', 'cross-site'],
      ['Sec-Fetch-Site', 'same-site'],
    ] as const) {
      await write(ana).set('X-CSRF-Token', ana.csrf).set(header, value).send(body).expect(403);
      await request(api.url)
        .post(`${API}/auth/login`)
        .set(header, value)
        .send({ username: 'ana', password: PASSWORD })
        .expect(403);
    }
    await write(ana)
      .set('X-CSRF-Token', ana.csrf)
      .set('Origin', 'http://127.0.0.1:3000')
      .send({ name: 'ana' })
      .expect(200);
  });

  test('CORS no autoriza a otros orígenes', async () => {
    const res = await request(api.url)
      .options(`${API}/auth/me`)
      .set('Origin', 'https://evil.test')
      .set('Access-Control-Request-Method', 'GET');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('un formulario normal no llega a interpretarse', async () => {
    await request(api.url)
      .post(`${API}/auth/login`)
      .type('form')
      .send({ username: 'ana', password: PASSWORD })
      .expect(400);
  });
});

describe('entradas', () => {
  test('inyección SQL, recorrido de rutas y marcas raras: 404, 400 o 401, nunca 500', async () => {
    const nasty = [
      "' OR '1'='1",
      "'; DROP TABLE users; --",
      '../../../etc/passwd',
      '%2e%2e%2f%2e%2e',
      '\0',
      '__proto__',
    ];
    for (const value of nasty) {
      const id = encodeURIComponent(value);
      for (const path of [`/subjects/${id}`, `/subjects/${SID}/topics/${id}`, `/labs/${id}`, `/concepts/${id}`])
        expect([path, (await ana.get(path)).status]).toEqual([path, 404]);
      const login = await api.client().post('/auth/login', { username: value, password: value });
      expect([value, login.status]).toEqual([value, value === '\0' ? 400 : 401]);
      await admin.get(`/admin/users?search=${id}`).expect(value === '\0' ? 400 : 200);
      await admin.get(`/admin/users/${id}`).expect(404);
    }
    expect((await api.db.rows('SELECT count(*)::int AS n FROM users'))[0]).not.toEqual({ n: 0 });
  });

  test('tipos inesperados y campos de más se rechazan con un mensaje', async () => {
    for (const body of [
      { username: { $ne: null }, password: 'x' },
      { username: ['ana'], password: 'x' },
      { username: 'ana' },
      { username: 'ana', password: 'x', extra: 1 },
      [],
    ]) {
      const res = await api.client().post('/auth/login', body).expect(400);
      expect(res.body).toMatchObject({ statusCode: 400, code: expect.any(String), message: expect.any(String) });
    }
    await admin.get('/admin/users?pageSize=100000').expect(400);
    await admin.get('/admin/users?page=0').expect(400);
    await admin.get('/admin/audit?from=ayer').expect(400);
  });

  test('cuerpos enormes o mal formados', async () => {
    const post = () => request(api.url).post(`${API}/auth/login`).set('Content-Type', 'application/json');
    await post()
      .send(JSON.stringify({ username: 'a', password: 'x'.repeat(40_000) }))
      .expect(413);
    const bad = await post().send('{"username": ').expect(400);
    expect(bad.text).not.toMatch(/JSON\.parse|position|at /);
  });

  test('__proto__ en el cuerpo no contamina nada', async () => {
    await request(api.url)
      .post(`${API}/auth/login`)
      .set('Content-Type', 'application/json')
      .send('{"username":"ana","password":"x","__proto__":{"role":"ADMIN"}}');
    expect(({} as { role?: string }).role).toBeUndefined();
  });
});

describe('respuestas', () => {
  test('cabeceras de seguridad y sin caché en la API', async () => {
    const { headers } = await ana.get('/auth/me').expect(200);
    expect(headers['content-security-policy']).toMatch(/default-src 'self'.*frame-ancestors 'none'/);
    expect(headers).toMatchObject({
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      'cache-control': 'no-store',
    });
    expect(headers['permissions-policy']).toMatch(/camera=\(\)/);
    expect(headers['x-powered-by']).toBeUndefined();
    expect(headers['x-request-id']).toBeTruthy();
  });

  test('un error interno no enseña nada de dentro y deja un identificador para buscarlo', async () => {
    // Se provoca de verdad: la tabla deja de existir mientras dura la petición.
    await api.db.owner.query('ALTER TABLE concept_favorites RENAME TO escondida');
    try {
      const res = await ana.get('/concepts').expect(500);
      expect(Object.keys(res.body).sort()).toEqual(['code', 'message', 'requestId', 'statusCode']);
      expect(res.text).not.toMatch(/concept_favorites|prisma|select|node_modules|\.ts|\.js/i);
      expect(res.body.requestId).toBe(res.headers['x-request-id']);
    } finally {
      await api.db.owner.query('ALTER TABLE escondida RENAME TO concept_favorites');
    }
  });

  test('un X-Request-Id ajeno solo se acepta si es inofensivo', async () => {
    const res = await ana.get('/auth/me').set('X-Request-Id', 'x"} inyectado');
    expect(res.headers['x-request-id']).not.toContain('inyectado');
  });

  test('las preguntas viajan sin respuestas ni procedencia', async () => {
    const forbidden = /"(answer|patterns|accepted|explanation|solution|pairs|sources|source|origin)":/;
    const topic = await ana.get(`/subjects/${SID}/topics/${TID}`).expect(200);
    expect(topic.text).not.toMatch(forbidden);
    const attempt = await ana.post(`/subjects/${SID}/topics/${TID}/assessment/attempt`).expect(200);
    expect(attempt.text).not.toMatch(forbidden);
    const lab = await ana.get(`/labs/${TID}`).expect(200);
    expect(lab.text).not.toMatch(/"check":|checks\//);
  });

  test('ficheros: se sirve la interfaz, nada más', async () => {
    const get = (p: string) => request(api.url).get(p);
    expect((await get('/').expect(200)).headers['cache-control']).toBe('no-cache');
    expect((await get('/assets/a-123.js').expect(200)).headers['cache-control']).toMatch(/immutable/);
    for (const p of [
      '/.oculto',
      '/.env',
      '/../package.json',
      '/%2e%2e/package.json',
      '/assets/..%2f.oculto',
      '/metrics',
    ])
      expect([p, (await get(p)).status]).toEqual([p, 404]);
  });

  test('la salud no da detalles de la instalación', async () => {
    const { body } = await request(api.url).get('/health/ready').expect(200);
    expect(body).toEqual({ status: 'ok', checks: { database: 'up', redis: 'up' } });
  });
});

describe('auditoría', () => {
  test('registra los hechos sin contraseñas, tokens ni cookies', async () => {
    const actions = (await api.db.rows<{ action: string }>('SELECT DISTINCT action FROM audit_events')).map(
      (r) => r.action,
    );
    expect(actions).toEqual(
      expect.arrayContaining(['auth.register', 'auth.login', 'auth.csrf', 'access.denied', 'user.role_change']),
    );
    const text = JSON.stringify(await api.db.rows('SELECT * FROM audit_events'));
    for (const secret of [PASSWORD, ana.cookie.split('=')[1]!, ana.csrf]) expect(text).not.toContain(secret);
  });

  test('el registro del proceso es JSON y tampoco los lleva', () => {
    const lines = api.logs().trim().split('\n');
    expect(lines.length).toBeGreaterThan(50);
    const entries = lines.map((l) => JSON.parse(l) as { level: string; time: string; req?: { id: string } });
    expect(entries.every((e) => e.level && e.time)).toBe(true);
    expect(entries.some((e) => e.req?.id)).toBe(true);
    for (const secret of [PASSWORD, ana.cookie.split('=')[1]!, ana.csrf, api.db.vars.APP_SECRET, 'app-test'])
      expect(api.logs()).not.toContain(secret);
  });

  test('el rol de la aplicación no puede reescribirla ni cambiar el esquema', async () => {
    const app = new pg.Client(api.db.vars.DATABASE_URL);
    await app.connect();
    for (const sql of [
      'DELETE FROM audit_events',
      "UPDATE audit_events SET outcome = 'success'",
      'DROP TABLE users',
      'CREATE TABLE x (a int)',
      'SELECT * FROM _prisma_migrations',
      'SELECT * FROM pg_authid',
    ])
      await expect(app.query(sql)).rejects.toThrow(/permission denied|must be owner/);
    await app.end();
  });
});
