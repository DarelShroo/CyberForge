import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { type Client, cli, PASSWORD, startApi, type TestApi } from '../support/harness.js';

let api: TestApi;
let admin: Client;
beforeAll(async () => {
  api = await startApi();
}, 120_000);
afterAll(() => api.close());

const tokenOf = (url: string) => /token=([a-f0-9]{64})$/.exec(url)![1]!;

describe('primer administrador', () => {
  test('se crea desde la línea de órdenes, nunca con una contraseña por defecto', async () => {
    const run = (args: string[], input = '') => cli(api.db.vars, args, input);
    expect((await run(['admin:create', 'jefa'])).code).toBe(2); // sin terminal ni --password-stdin
    expect((await run(['admin:create', 'jefa', '--password-stdin'], 'corta')).code).toBe(1);
    const ok = await run(['admin:create', 'jefa', '--password-stdin'], `${PASSWORD}\n`);
    expect(ok.code).toBe(0);
    expect(ok.output).not.toContain(PASSWORD);
    expect((await run(['admin:create', 'jefa', '--password-stdin'], PASSWORD)).code).toBe(1);
    admin = api.client();
    expect((await admin.login('jefa')).body.profile.role).toBe('ADMIN');
  });

  test('o con un enlace de un solo uso', async () => {
    const { output } = await cli(api.db.vars, ['admin:create', 'otra', '--link']);
    const token = tokenOf(output.trim());
    const c = api.client();
    await c.post('/auth/password/reset', { token, password: 'corta' }).expect(400);
    await c.post('/auth/password/reset', { token, password: 'mi frase elegida' }).expect(200);
    await c.post('/auth/password/reset', { token, password: 'mi frase elegida' }).expect(400);
    await c.login('otra', 'mi frase elegida');
    await c.get('/admin/users').expect(200);
  });
});

describe('gestión de cuentas', () => {
  test('listado paginado y con filtros, sin hashes', async () => {
    for (const name of ['uno', 'dos', 'tres']) await api.user(name);
    const page = await admin.get('/admin/users?pageSize=2&role=STUDENT').expect(200);
    expect(page.body).toMatchObject({ total: 3, page: 1, pageSize: 2 });
    expect(page.body.items).toHaveLength(2);
    expect(page.text).not.toMatch(/password|hash|argon2/i);
    expect(
      (await admin.get('/admin/users?search=DOS')).body.items.map((u: { username: string }) => u.username),
    ).toEqual(['dos']);
    // Los comodines de LIKE se buscan como texto.
    expect((await admin.get('/admin/users?search=%25')).body.total).toBe(0);
  });

  test('alta de un profesor con enlace, cambio de estado, baja y restauración', async () => {
    const { user, resetLink } = (await admin.post('/admin/users', { username: 'profe', role: 'TEACHER' }).expect(201))
      .body;
    const c = api.client();
    await c.post('/auth/password/reset', { token: tokenOf(resetLink.url), password: PASSWORD }).expect(200);
    await c.login('profe');
    await c.get('/teaching/students').expect(200);

    const path = `/admin/users/${user.id}`;
    await admin.patch(path, { status: 'DISABLED' }).expect(200);
    await c.get('/auth/me').expect(401);
    await c.post('/auth/login', { username: 'profe', password: PASSWORD }).expect(401);
    await admin.patch(path, { status: 'ACTIVE' }).expect(200);
    await c.login('profe');
    await admin.delete(path).expect(204);
    await c.get('/auth/me').expect(401);
    await admin.delete(path).expect(409);
    expect((await admin.get('/admin/users?deleted=true')).body.total).toBe(1);
    await admin.post(`${path}/restore`).expect(200);
    await c.login('profe');
    expect((await admin.delete(`${path}/sessions`).expect(200)).body.count).toBe(1);
    await c.get('/auth/me').expect(401);
  });

  test('nunca se queda sin administradores, ni con dos bajas cruzadas a la vez', async () => {
    const second = api.client();
    await second.login('otra', 'mi frase elegida');
    const results = await Promise.all([
      admin.patch(`/admin/users/${second.id}`, { role: 'STUDENT' }),
      second.patch(`/admin/users/${admin.id}`, { role: 'STUDENT' }),
    ]);
    expect(results.map((r) => r.status)).toContain(200);
    const [left] = await api.db.rows<{ n: number }>("SELECT count(*)::int AS n FROM users WHERE role = 'ADMIN'");
    expect(left!.n).toBe(1);
    await api.db.owner.query("UPDATE users SET role = 'ADMIN' WHERE username = 'jefa'");
    await admin.login('jefa');
  });

  test('la auditoría dice quién hizo qué, con filtros', async () => {
    const { body } = await admin.get('/admin/audit?action=user.&pageSize=100').expect(200);
    const actions = body.items.map((e: { action: string }) => e.action);
    expect(actions).toEqual(
      expect.arrayContaining(['user.create', 'user.status_change', 'user.delete', 'user.restore']),
    );
    expect(body.items.every((e: { action: string }) => e.action.startsWith('user.'))).toBe(true);
    expect((await admin.get(`/admin/audit?actorId=${admin.id}&outcome=success`)).body.total).toBeGreaterThan(0);
  });
});

test('sin recuperación por correo, el administrador da un enlace y caduca a la hora', async () => {
  const c = await api.user('olvida');
  const link = async () => tokenOf((await admin.post(`/admin/users/${c.id}/reset-link`).expect(200)).body.url);
  const [old, expired] = [await link(), await link()];
  await c.post('/auth/password/reset', { token: old, password: 'otra frase nueva' }).expect(400); // anulado por el segundo
  await api.db.owner.query("UPDATE password_reset_tokens SET expires_at = now() - interval '1 second'");
  await c.post('/auth/password/reset', { token: expired, password: 'otra frase nueva' }).expect(400);
  await c.post('/auth/password/reset', { token: await link(), password: 'otra frase nueva' }).expect(200);
  await c.get('/auth/me').expect(401); // se cerraron sus sesiones
  await c.login('olvida', 'otra frase nueva');
});

test('con el registro cerrado nadie se da de alta', async () => {
  const closed = await startApi({ REGISTRATION: 'closed' });
  try {
    await closed.client().post('/auth/register', { username: 'nuevo', password: PASSWORD }).expect(403);
    expect((await closed.client().get('/auth/status')).body).toMatchObject({
      registration: 'closed',
      hasProfiles: false,
    });
  } finally {
    await closed.close();
  }
});

describe('ranking de progreso', () => {
  const TOPIC = '/subjects/network-system-hardening/topics/linux-service-hardening';
  const read = (c: Client, section: string) => c.post(`${TOPIC}/sections/${section}/read`).expect(200);
  type Entry = { username: string; position: number; status: string; [k: string]: unknown };

  test('todas las cuentas activas o desactivadas por su progreso, sin bajas ni datos sensibles', async () => {
    const [lider, segunda, apagada, baja] = await Promise.all(
      ['lider', 'segunda', 'apagada', 'baja'].map((n) => api.user(n)),
    );
    for (const s of ['introduccion', 'fundamentos', 'conceptos']) await read(lider!, s);
    await read(segunda!, 'introduccion');
    await read(baja!, 'introduccion');
    await admin.patch(`/admin/users/${apagada!.id}`, { status: 'DISABLED' }).expect(200);
    await admin.delete(`/admin/users/${baja!.id}`).expect(204);

    const res = await admin.get('/admin/ranking').expect(200);
    expect(res.text).not.toMatch(/password|hash|argon2|email/i);
    const items = res.body.items as Entry[];
    const mine = items.filter((u) => ['lider', 'segunda', 'apagada', 'baja'].includes(u.username));
    expect(mine.map((u) => u.username)).toEqual(['lider', 'segunda', 'apagada']);
    expect(mine[0]).toMatchObject({ sectionsRead: 3, role: 'STUDENT', status: 'ACTIVE' });
    expect(mine[1]!.position).toBeLessThan(mine[2]!.position);
    expect(mine[2]!.status).toBe('DISABLED');
    expect(items[0]!.position).toBe(1);
    expect(items).toHaveLength((await admin.get('/admin/users').expect(200)).body.total);

    // Las cifras son las mismas que la persona ve en su página de progreso.
    const own = (await lider!.get('/progress').expect(200)).body.totals;
    expect(mine[0]).toMatchObject({
      percent: own.percent,
      publishedPercent: own.publishedPercent,
      topicsTotal: own.topicsTotal,
      exercisesTotal: own.exercisesTotal,
      labsTotal: own.labsTotal,
    });
  });

  test('solo para administradores', async () => {
    const profe = api.client();
    await profe.login('profe');
    await profe.get('/admin/ranking').expect(403);
    await (await api.user('curiosa')).get('/admin/ranking').expect(403);
    await api.client().get('/admin/ranking').expect(401);
  });
});

describe('último administrador con peticiones cruzadas a la vez', () => {
  // Instancia propia: solo existen los administradores de estas pruebas.
  let iso: TestApi;
  const admins: Record<'a' | 'b' | 'c', Client> = {} as never;
  const NAME = { a: 'admin-a', b: 'admin-b', c: 'admin-c' } as const;
  const ROUNDS = 10;
  beforeAll(async () => {
    iso = await startApi();
    for (const k of ['a', 'b', 'c'] as const) admins[k] = await iso.user(NAME[k], 'ADMIN');
  }, 120_000);
  afterAll(() => iso.close());

  /** Deja como administradores activos exactamente a `keys` y les abre una sesión nueva, comprobada. */
  async function reset(keys: ('a' | 'b' | 'c')[]) {
    await iso.db.owner.query(
      `UPDATE users SET role = (CASE WHEN id = ANY($1::uuid[]) THEN 'ADMIN' ELSE 'STUDENT' END)::"Role",
                        status = 'ACTIVE', deleted_at = NULL`,
      [keys.map((k) => admins[k].id)],
    );
    for (const k of keys) {
      await admins[k].login(NAME[k]);
      await admins[k].get('/admin/users').expect(200);
    }
  }
  const activeAdmins = async () =>
    (
      await iso.db.rows<{ username: string }>(
        "SELECT username FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE' AND deleted_at IS NULL ORDER BY username",
      )
    ).map((r) => r.username);

  type Cross = (x: Client, y: Client) => Promise<{ status: number }>[];
  const remove = (x: Client, y: Client) => x.delete(`/admin/users/${y.id}`);
  const crosses: Record<string, Cross> = {
    'DELETE × DELETE': (x, y) => [remove(x, y), remove(y, x)],
    'DISABLED × DISABLED': (x, y) => [
      x.patch(`/admin/users/${y.id}`, { status: 'DISABLED' }),
      y.patch(`/admin/users/${x.id}`, { status: 'DISABLED' }),
    ],
    'DELETE × cambio de rol': (x, y) => [remove(x, y), y.patch(`/admin/users/${x.id}`, { role: 'STUDENT' })],
  };

  test.each(Object.keys(crosses))(
    '%s, repetido: siempre queda un administrador activo sin baja y nunca hay un 5xx',
    async (name) => {
      const failures: string[] = [];
      let applied = 0;
      for (let round = 0; round < ROUNDS; round++) {
        await reset(['a', 'b']);
        const statuses = (await Promise.all(crosses[name]!(admins.a, admins.b))).map((r) => r.status);
        const left = await activeAdmins();
        applied += statuses.filter((s) => s >= 200 && s < 300).length;
        if (left.length === 0 || statuses.some((s) => s >= 500))
          failures.push(`ronda ${round}: respuestas ${statuses.join(', ')} → quedan [${left.join(', ')}]`);
      }
      expect(failures).toEqual([]);
      // Que la prueba no pase en vacío: alguna de las operaciones se llegó a aplicar.
      expect(applied).toBeGreaterThan(0);
    },
    120_000,
  );

  test('tres administradores dándose de baja en círculo a la vez: siempre queda uno', async () => {
    const failures: string[] = [];
    for (let round = 0; round < ROUNDS; round++) {
      await reset(['a', 'b', 'c']);
      const { a, b, c } = admins;
      const statuses = (await Promise.all([remove(a, b), remove(b, c), remove(c, a)])).map((r) => r.status);
      const left = await activeAdmins();
      if (left.length === 0 || statuses.some((s) => s >= 500))
        failures.push(`ronda ${round}: respuestas ${statuses.join(', ')} → quedan [${left.join(', ')}]`);
    }
    expect(failures).toEqual([]);
  }, 120_000);
});
