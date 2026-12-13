import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { PASSWORD, startApi, type TestApi } from '../support/harness.js';

let api: TestApi;
beforeAll(async () => void (api = await startApi()), 120_000);
afterAll(() => api.close());

describe('registro', () => {
  test('crea un alumno, abre sesión y no devuelve nada sensible', async () => {
    const c = api.client();
    const res = await c.register('Ana', { name: '  Ana   Pérez‮ ' });
    expect(res.body.profile).toMatchObject({ username: 'ana', name: 'Ana Pérez', role: 'STUDENT' });
    expect(res.body.adoptedLegacy).toBe(false);
    expect(res.text).not.toMatch(/argon2|hash/i);
    const [cookie] = res.headers['set-cookie'] as unknown as string[];
    expect(cookie).toMatch(/^cf_session=[a-f0-9]{64}; .*HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).toMatch(/Path=\//);
    expect((await c.get('/auth/me').expect(200)).body).toMatchObject({ username: 'ana', email: null });
  });

  test('la contraseña se guarda con Argon2id y de la sesión solo el hash de su token', async () => {
    const [user] = await api.db.rows<{ password_hash: string }>(
      "SELECT password_hash FROM users WHERE username = 'ana'",
    );
    expect(user!.password_hash).toMatch(/^\$argon2id\$/);
    const c = await api.user('hash');
    const token = c.cookie.split('=')[1]!;
    expect(await api.db.rows('SELECT 1 FROM sessions WHERE token_hash = $1', [token])).toHaveLength(0);
    expect(await api.db.rows('SELECT 1 FROM sessions WHERE user_id = $1', [c.id])).toHaveLength(1);
  });

  test('usuario repetido (también con otras mayúsculas) y contraseñas débiles', async () => {
    const c = api.client();
    await c.post('/auth/register', { username: 'ANA', password: PASSWORD }).expect(409);
    for (const password of ['corta', 'Password1234', 'soy-bea-de-verdad', 'x'.repeat(201)])
      await c.post('/auth/register', { username: 'bea', password }).expect(400);
    await c.post('/auth/register', { username: 'a b', password: PASSWORD }).expect(400);
    expect(await api.db.rows("SELECT 1 FROM users WHERE username = 'bea'")).toHaveLength(0);
  });

  test('dos registros simultáneos del mismo usuario: solo entra uno', async () => {
    const body = { username: 'carrera', password: PASSWORD };
    const codes = await Promise.all([1, 2, 3].map(() => api.client().post('/auth/register', body)));
    expect(codes.map((r) => r.status).sort()).toEqual([201, 409, 409]);
  });
});

describe('acceso y sesiones', () => {
  test('el error es el mismo si la cuenta no existe, está desactivada o la contraseña no es correcta', async () => {
    await api.user('baja');
    await api.db.owner.query("UPDATE users SET status = 'DISABLED' WHERE username = 'baja'");
    const attempts = [
      { username: 'ana', password: 'no es esta clave' },
      { username: 'nadie', password: 'no es esta clave' },
      { username: 'baja', password: PASSWORD },
    ];
    const seen = [];
    for (const a of attempts) {
      const { body } = await api.client().post('/auth/login', a).expect(401);
      delete body.requestId;
      seen.push(JSON.stringify(body));
    }
    expect(new Set(seen).size).toBe(1);
  });

  test('entrar rota la sesión que trajera el navegador', async () => {
    const c = await api.user('rota');
    const before = c.cookie;
    await c.login('rota');
    expect(c.cookie).not.toBe(before);
    c.cookie = before;
    await c.get('/auth/me').expect(401);
  });

  test('cerrar sesión la invalida en el servidor, no solo en el navegador', async () => {
    const c = await api.user('sale');
    const res = await c.post('/auth/logout').expect(200);
    expect(String(res.headers['set-cookie'])).toMatch(/cf_session=;/);
    await c.get('/auth/me').expect(401);
  });

  test('listar, cerrar una y cerrar todas las sesiones', async () => {
    const a = await api.user('varias');
    const [b, c] = [api.client(), api.client()];
    await b.login('varias');
    await c.login('varias');
    const list = (await a.get('/auth/sessions').expect(200)).body as { id: string; current: boolean }[];
    expect(list).toHaveLength(3);
    expect(list.filter((s) => s.current)).toHaveLength(1);

    const idOfC = ((await c.get('/auth/sessions')).body as typeof list).find((s) => s.current)!.id;
    await a.delete(`/auth/sessions/${idOfC}`).expect(200);
    await c.get('/auth/me').expect(401);

    expect((await a.delete('/auth/sessions').expect(200)).body.count).toBe(1);
    await b.get('/auth/me').expect(401);
    await a.get('/auth/me').expect(200);

    await a.post('/auth/logout-all').expect(200);
    await a.get('/auth/me').expect(401);
  });

  test('caducan por inactividad y por edad', async () => {
    const c = await api.user('caduca');
    const set = (sql: string) => api.db.owner.query(`UPDATE sessions SET ${sql} WHERE user_id = $1`, [c.id]);
    await set("last_seen_at = now() - interval '13 days'");
    await c.get('/auth/me').expect(200);
    await set("last_seen_at = now() - interval '15 days'");
    await c.get('/auth/me').expect(401);
    await set(
      "last_seen_at = now(), created_at = now() - interval '40 days', expires_at = now() - interval '1 second'",
    );
    await c.get('/auth/me').expect(401);
  });

  test('una cuenta desactivada o dada de baja pierde el acceso al momento', async () => {
    const c = await api.user('fuera');
    await api.db.owner.query("UPDATE users SET status = 'DISABLED' WHERE id = $1", [c.id]);
    await c.get('/subjects').expect(401);
    await api.db.owner.query("UPDATE users SET status = 'ACTIVE', deleted_at = now() WHERE id = $1", [c.id]);
    await c.get('/subjects').expect(401);
  });
});

describe('contraseña', () => {
  test('cambiarla exige la actual, cierra las demás sesiones y rota la propia', async () => {
    const a = await api.user('cambia');
    const b = api.client();
    await b.login('cambia');
    const wrong = await a.post('/auth/password', { current: 'no es', password: 'otra frase larga' }).expect(403);
    expect(wrong.body.code).toBe('WRONG_PASSWORD');
    await b.get('/auth/me').expect(200);

    const before = a.cookie;
    await a.open(a.post('/auth/password', { current: PASSWORD, password: 'otra frase larga' }), 200);
    await a.get('/auth/me').expect(200);
    await b.get('/auth/me').expect(401);
    b.cookie = before;
    await b.get('/auth/me').expect(401);
    await api.client().post('/auth/login', { username: 'cambia', password: PASSWORD }).expect(401);
    await api.client().login('cambia', 'otra frase larga');
  });

  test('sin correo configurado la recuperación lo dice, sin revelar si la cuenta existe', async () => {
    const reply = async (identifier: string) => {
      const { body } = await api.client().post('/auth/password/forgot', { identifier }).expect(503);
      return body.message as string;
    };
    expect(await reply('ana')).toBe(await reply('nadie'));
  });
});

describe('perfil', () => {
  test('cambia el nombre visible y nada más', async () => {
    const c = await api.user('nombre');
    const res = await c.patch('/auth/profile', { name: '<b>Nuevo</b>' }).expect(200);
    // Se guarda tal cual: quien lo muestra (Vue) lo escapa.
    expect(res.body.profile).toMatchObject({ name: '<b>Nuevo</b>', role: 'STUDENT', username: 'nombre' });
    await c.patch('/auth/profile', { name: '  ' }).expect(400);
    await c.patch('/auth/profile', { name: 'x'.repeat(61) }).expect(400);
  });
});

test('la pantalla de acceso recibe opciones, no recuentos', async () => {
  const { body } = await api.client().get('/auth/status').expect(200);
  expect(body).toEqual({
    registration: 'open',
    hasProfiles: true,
    legacyProgress: false,
    mail: false,
    authenticated: false,
    profile: null,
    csrfToken: null,
  });
});
