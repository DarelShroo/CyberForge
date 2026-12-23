import { afterAll, beforeAll, beforeEach, describe, expect, test } from '@jest/globals';
import pg from 'pg';
import { type Client, cli, PASSWORD, startApi, type TestApi, until } from '../support/harness.js';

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
    let deletions = 0;
    for (let round = 0; round < ROUNDS; round++) {
      await reset(['a', 'b', 'c']);
      const { a, b, c } = admins;
      const [mark] = await iso.db.rows<{ id: string }>('SELECT coalesce(max(id), 0)::text AS id FROM audit_events');
      const statuses = (await Promise.all([remove(a, b), remove(b, c), remove(c, a)])).map((r) => r.status);
      const left = await activeAdmins();
      if (left.length === 0 || statuses.some((s) => s >= 500))
        failures.push(`ronda ${round}: respuestas ${statuses.join(', ')} → quedan [${left.join(', ')}]`);

      // Las bajas se hacen de una en una y se anotan en su transacción: el orden de id es el orden real.
      const acts = await iso.db.rows<{ actor_id: string; target_id: string }>(
        "SELECT actor_id, target_id FROM audit_events WHERE action = 'user.delete' AND id > $1::bigint ORDER BY id",
        [mark!.id],
      );
      deletions += acts.length;
      const gone = new Set<string>();
      for (const { actor_id, target_id } of acts) {
        if (gone.has(actor_id)) failures.push(`ronda ${round}: ${actor_id} da de baja a otro estando ya de baja`);
        gone.add(target_id);
      }
    }
    expect(failures).toEqual([]);
    expect(deletions).toBeGreaterThanOrEqual(ROUNDS); // cada ronda deja al menos una baja que comprobar
  }, 120_000);
});

describe('gestión de cuentas desde la línea de órdenes', () => {
  // Instancia propia: `unica` es la única administradora.
  let iso: TestApi;
  let unica: Client;
  let persona: Client;
  beforeAll(async () => {
    iso = await startApi();
    unica = await iso.user('unica', 'ADMIN');
    persona = await iso.user('persona');
  }, 120_000);
  afterAll(() => iso?.close());

  const run = (...args: string[]) => cli(iso.db.vars, args);
  const snapshot = async () => ({
    users: await iso.db.rows('SELECT id, role, status, deleted_at FROM users ORDER BY id'),
    open: await iso.db.rows('SELECT id FROM sessions WHERE revoked_at IS NULL ORDER BY id'),
    tokens: await iso.db.rows('SELECT id FROM password_reset_tokens ORDER BY id'),
    events: await iso.db.rows("SELECT id FROM audit_events WHERE action LIKE 'user.%' ORDER BY id"),
  });
  const lastEvent = async () =>
    (
      await iso.db.rows(
        "SELECT action, actor_id, target_id, metadata FROM audit_events WHERE action LIKE 'user.%' ORDER BY id DESC LIMIT 1",
      )
    )[0];

  test('admin:grant no puede degradar al último administrador: código 1 y nada cambia', async () => {
    const before = await snapshot();
    const { code, output } = await run('admin:grant', 'unica', '--role', 'STUDENT');
    expect({ code, ...(await snapshot()) }).toEqual({ code: 1, ...before });
    expect(output).toMatch(/administrador/i);
    expect(output).not.toMatch(/\n\s+at /); // un rechazo previsto, no una traza
    await unica.get('/admin/users').expect(200);
  });

  test.each([
    ['admin:grant a una cuenta que no existe', ['admin:grant', 'nadie'], 1],
    ['admin:grant con un rol que no existe', ['admin:grant', 'persona', '--role', 'ROOT'], 2],
    ['admin:grant sin cuenta', ['admin:grant'], 2],
    ['user:reset-link de una cuenta que no existe', ['user:reset-link', 'nadie'], 1],
    ['user:reset-link sin cuenta', ['user:reset-link'], 2],
  ])('%s falla sin cambios', async (_name, args, expected) => {
    const before = await snapshot();
    const { code } = await run(...args);
    expect({ code, ...(await snapshot()) }).toEqual({ code: expected, ...before });
  });

  test('user:reset-link da un enlace que sirve para elegir contraseña y queda anotado', async () => {
    const { code, output } = await run('user:reset-link', 'persona');
    expect(code).toBe(0);
    expect(await lastEvent()).toEqual({
      action: 'user.reset_link',
      actor_id: null,
      target_id: persona.id,
      metadata: { via: 'cli' },
    });
    const token = tokenOf(output.trim());
    await iso.client().post('/auth/password/reset', { token, password: 'elegida con enlace' }).expect(200);
    await iso.client().post('/auth/login', { username: 'persona', password: PASSWORD }).expect(401);
    await persona.login('persona', 'elegida con enlace');
  });

  test('admin:grant da el rol, cierra las sesiones y lo anota; con otra administradora ya se puede degradar', async () => {
    const nueva = await iso.user('ascendida');
    expect((await run('admin:grant', 'ascendida')).code).toBe(0); // sin --role: ADMIN
    expect(await lastEvent()).toEqual({
      action: 'user.role_change',
      actor_id: null,
      target_id: nueva.id,
      metadata: { from: 'STUDENT', to: 'ADMIN', via: 'cli' },
    });
    await nueva.get('/auth/me').expect(401);
    await nueva.login('ascendida');
    await nueva.get('/admin/users').expect(200);

    expect((await run('admin:grant', 'unica', '--role', 'STUDENT')).code).toBe(0);
    await unica.get('/auth/me').expect(401);
    await unica.login('unica');
    await unica.get('/admin/users').expect(403);
  });
});

describe('identificadores de cuenta escritos en mayúsculas', () => {
  // Instancia propia: `solo` es el único administrador.
  let iso: TestApi;
  let solo: Client;
  let otra: Client;
  let pair: [Client, Client] | undefined; // se crea en la primera prueba que la usa
  beforeAll(async () => {
    iso = await startApi();
    solo = await iso.user('solo', 'ADMIN');
    otra = await iso.user('otra-cuenta');
  }, 120_000);
  afterAll(() => iso?.close());

  const upper = (c: Client) => `/admin/users/${c.id.toUpperCase()}`;
  const activeAdmins = async () =>
    (
      await iso.db.rows<{ username: string }>(
        "SELECT username FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE' AND deleted_at IS NULL ORDER BY username",
      )
    ).map((r) => r.username);

  test.each([
    ['PATCH role', (c: Client) => c.patch(upper(c), { role: 'STUDENT' })],
    ['PATCH status', (c: Client) => c.patch(upper(c), { status: 'DISABLED' })],
    ['DELETE', (c: Client) => c.delete(upper(c))],
  ])('el único administrador no se toca a sí mismo con su id en mayúsculas (%s)', async (_name, act) => {
    expect((await act(solo)).status).toBe(400);
    expect(await activeAdmins()).toEqual(['solo']);
    await solo.get('/admin/users').expect(200);
  });

  test.each(['cada uno a sí mismo', 'uno al otro'])(
    'dos administradores degradándose a la vez con id en mayúsculas (%s): queda al menos uno y no hay 5xx',
    async (mode) => {
      pair ??= [await iso.user('par-x', 'ADMIN'), await iso.user('par-y', 'ADMIN')];
      const [x, y] = pair;
      await iso.db.owner.query("UPDATE users SET role = 'STUDENT' WHERE username = 'solo'");
      try {
        for (let round = 0; round < 5; round++) {
          await iso.db.owner.query("UPDATE users SET role = 'ADMIN' WHERE username IN ('par-x', 'par-y')");
          await x.login('par-x');
          await y.login('par-y');
          const [first, second] = mode === 'uno al otro' ? [y, x] : [x, y];
          const results = await Promise.all([
            x.patch(upper(first), { role: 'STUDENT' }),
            y.patch(upper(second), { role: 'STUDENT' }),
          ]);
          expect(results.some((r) => r.status >= 500)).toBe(false);
          expect((await activeAdmins()).length).toBeGreaterThanOrEqual(1);
        }
      } finally {
        await iso.db.owner.query("UPDATE users SET role = 'ADMIN' WHERE username = 'solo'");
        await iso.db.owner.query("UPDATE users SET role = 'STUDENT' WHERE username IN ('par-x', 'par-y')");
        await solo.login('solo');
      }
    },
    60_000,
  );

  test('una operación válida sobre otra cuenta se audita con su id en minúsculas', async () => {
    const res = await solo.patch(upper(otra), { role: 'TEACHER' }).expect(200);
    expect(res.body.id).toBe(otra.id);
    const events = await iso.db.rows<{ target_id: string }>(
      "SELECT target_id FROM audit_events WHERE action = 'user.role_change' AND target_id ILIKE $1",
      [otra.id],
    );
    expect(events.map((e) => e.target_id)).toEqual([otra.id]);
    expect(otra.id).toBe(otra.id.toLowerCase());
  });

  test('un id que no es UUID sigue siendo un 404 con el mismo mensaje', async () => {
    const res = await solo.patch('/admin/users/no-es-uuid', { role: 'STUDENT' }).expect(404);
    expect(res.body).toMatchObject({ code: 'NOT_FOUND', message: 'Usuario no encontrado.' });
  });
});

describe('un administrador que deja de serlo con la petición ya en marcha', () => {
  let iso: TestApi;
  let boss: Client;
  let target: Client;
  beforeAll(async () => {
    iso = await startApi();
    boss = await iso.user('saliente', 'ADMIN');
    await iso.user('permanente', 'ADMIN'); // así ningún rechazo se debe a la regla del último administrador
    target = await iso.user('afectada');
  }, 120_000);
  afterAll(() => iso?.close());
  beforeEach(async () => {
    await iso.db.owner.query("UPDATE users SET role = 'ADMIN', status = 'ACTIVE', deleted_at = NULL WHERE id = $1", [
      boss.id,
    ]);
    await iso.db.owner.query("UPDATE users SET role = 'STUDENT', status = 'ACTIVE', deleted_at = NULL WHERE id = $1", [
      target.id,
    ]);
    await boss.login('saliente');
    await target.login('afectada');
  });

  const acts = {
    'cambiar el rol': () => boss.patch(`/admin/users/${target.id}`, { role: 'TEACHER' }),
    desactivar: () => boss.patch(`/admin/users/${target.id}`, { status: 'DISABLED' }),
    'dar de baja': () => boss.delete(`/admin/users/${target.id}`),
  };
  type Act = keyof typeof acts;
  // El resto de operaciones de gestión de cuentas siguen la misma regla.
  const more = {
    crear: () => boss.post('/admin/users', { username: 'creada', role: 'STUDENT' }),
    restaurar: () => boss.post(`/admin/users/${target.id}/restore`),
    'dar un enlace': () => boss.post(`/admin/users/${target.id}/reset-link`),
    'cerrar sesiones': () => boss.delete(`/admin/users/${target.id}/sessions`),
  };
  type More = keyof typeof more;
  const all = { ...acts, ...more };
  const lapses = {
    degradado: "role = 'STUDENT'",
    desactivado: "status = 'DISABLED'",
    'de baja': 'deleted_at = now()',
  };
  type Lapse = keyof typeof lapses;

  /**
   * Otra conexión cambia al administrador sin confirmar: el guard aún lo ve en activo y la operación, que
   * bloquea a los administradores, espera a esa fila. Al verla esperando se cierra la transacción con `end`.
   */
  async function during(act: Act | More, change: string, end: 'COMMIT' | 'ROLLBACK') {
    const other = new pg.Client(iso.db.vars.OWNER_DATABASE_URL);
    await other.connect();
    try {
      const pid = (await other.query('SELECT pg_backend_pid() AS pid')).rows[0].pid as number;
      await other.query('BEGIN');
      await other.query(`UPDATE users SET ${change} WHERE id = $1`, [boss.id]);
      let early: number | undefined;
      const pending = all[act]().then((res) => {
        early = res.status;
        return res;
      });
      await until(async () => {
        if (early !== undefined) throw new Error(`Respondió ${early} sin esperar a la fila del administrador`);
        const waiting = await iso.db.rows(
          'SELECT pid FROM pg_locks WHERE NOT granted AND $1::int = ANY(pg_blocking_pids(pid))',
          [pid],
        );
        return waiting.length > 0;
      });
      await other.query(end);
      return await pending;
    } finally {
      await other.end();
    }
  }

  const state = async () => ({
    user: await iso.db.rows('SELECT role, status, deleted_at FROM users WHERE id = $1', [target.id]),
    openSessions: await iso.db.rows(
      'SELECT count(*)::int AS n FROM sessions WHERE user_id = $1 AND revoked_at IS NULL',
      [target.id],
    ),
    events: await iso.db.rows(
      "SELECT id, action FROM audit_events WHERE action LIKE 'user.%' AND target_id = $1 ORDER BY id",
      [target.id],
    ),
  });

  test.each((Object.keys(lapses) as Lapse[]).flatMap((l) => (Object.keys(acts) as Act[]).map((a) => [l, a] as const)))(
    '%s después del guard: %s responde 403 y no deja cambio ni evento',
    async (lapse, act) => {
      const before = await state();
      const res = await during(act, lapses[lapse], 'COMMIT');
      expect({ status: res.status, ...(await state()) }).toEqual({ status: 403, ...before });
      await target.get('/auth/me').expect(200);
    },
  );

  test.each(Object.keys(acts) as Act[])(
    'si el cambio del administrador no se confirma, %s termina con normalidad y deja su evento',
    async (act) => {
      const before = await state();
      const res = await during(act, lapses.degradado, 'ROLLBACK');
      expect(res.status).toBe(act === 'dar de baja' ? 204 : 200);
      const after = await state();
      expect(after.user).not.toEqual(before.user);
      expect(after.events).toHaveLength(before.events.length + 1);
    },
  );

  test('una operación en marcha no frena las inserciones que apuntan a los administradores bloqueados', async () => {
    const holder = new pg.Client(iso.db.vars.OWNER_DATABASE_URL);
    const other = new pg.Client(iso.db.vars.OWNER_DATABASE_URL);
    await Promise.all([holder.connect(), other.connect()]);
    let pending: Promise<{ status: number }> | undefined;
    try {
      // La auditoría es lo último que escribe la operación: se retiene ahí, con los administradores ya bloqueados.
      const pid = (await holder.query('SELECT pg_backend_pid() AS pid')).rows[0].pid as number;
      await holder.query('BEGIN');
      await holder.query('LOCK TABLE audit_events IN SHARE MODE');
      pending = more['dar un enlace']().then((res) => res);
      await until(async () => {
        const waiting = await iso.db.rows(
          'SELECT pid FROM pg_locks WHERE NOT granted AND $1::int = ANY(pg_blocking_pids(pid))',
          [pid],
        );
        return waiting.length > 0;
      });

      const admins = await iso.db.rows<{ id: string }>("SELECT id FROM users WHERE role = 'ADMIN' ORDER BY id");
      expect(admins).toHaveLength(2);
      await other.query("SET lock_timeout = '500ms'");
      for (const [i, { id }] of admins.entries()) {
        // Control: la fila está bloqueada de verdad para quien quiera cambiarla.
        await expect(
          other.query('SELECT id FROM users WHERE id = $1 FOR NO KEY UPDATE NOWAIT', [id]),
        ).rejects.toMatchObject({ code: '55P03' });
        const inserted = await other.query(
          "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')",
          [String(i).repeat(64), id],
        );
        expect(inserted.rowCount).toBe(1);
      }
      await holder.query('COMMIT');
      expect((await pending).status).toBe(200);
    } finally {
      await holder.end(); // si algo falló, suelta la auditoría y la operación termina
      await pending?.catch(() => undefined);
      await other.end();
    }
  });

  /** Además del objetivo: las cuentas creadas, los enlaces emitidos y los eventos del propio administrador. */
  const extra = async () => ({
    ...(await state()),
    created: await iso.db.rows("SELECT id FROM users WHERE username = 'creada'"),
    tokens: await iso.db.rows('SELECT id FROM password_reset_tokens WHERE user_id = $1', [target.id]),
    byBoss: await iso.db.rows("SELECT id FROM audit_events WHERE action LIKE 'user.%' AND actor_id = $1", [boss.id]),
  });

  test.each((Object.keys(lapses) as Lapse[]).flatMap((l) => (Object.keys(more) as More[]).map((a) => [l, a] as const)))(
    '%s después del guard: %s responde 403 y no deja cambio ni evento',
    async (lapse, act) => {
      // Restaurar necesita una cuenta dada de baja; las demás, una activa con sesión abierta.
      if (act === 'restaurar')
        await iso.db.owner.query('UPDATE users SET deleted_at = now() WHERE id = $1', [target.id]);
      const before = await extra();
      const res = await during(act, lapses[lapse], 'COMMIT');
      expect({ status: res.status, ...(await extra()) }).toEqual({ status: 403, ...before });
      if (act !== 'restaurar') await target.get('/auth/me').expect(200);
    },
  );
});
