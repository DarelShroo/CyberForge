import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer, type AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { Redis } from 'ioredis';
import pg from 'pg';
import request, { type Test } from 'supertest';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const env = (name: string): string => process.env[name] ?? '';
const TEST_OWNER_URL = env('TEST_OWNER_URL');
const TEST_APP_URL = env('TEST_APP_URL');
const TEST_REDIS_URL = env('TEST_REDIS_URL');
export const API = '/api/v1';
export const PASSWORD = 'frase larga de prueba';

/** Base de datos propia, clonada de la plantilla, Redis vacío y el entorno con el que arrancar los procesos. */
export async function createDatabase(extra: Record<string, string> = {}) {
  const name = `cf_${randomBytes(6).toString('hex')}`;
  const admin = new pg.Client(`${TEST_OWNER_URL}/postgres`);
  await admin.connect();
  await admin.query(`CREATE DATABASE ${name} TEMPLATE cf_template`);

  const redis = new Redis(TEST_REDIS_URL);
  await redis.flushall();
  await redis.quit();

  const owner = new pg.Client(`${TEST_OWNER_URL}/${name}`);
  await owner.connect();
  const vars = {
    NODE_ENV: 'test',
    SWAGGER_ENABLED: 'true',
    PUBLIC_URL: 'http://127.0.0.1:3000',
    DATABASE_URL: `${TEST_APP_URL}/${name}`,
    OWNER_DATABASE_URL: `${TEST_OWNER_URL}/${name}`,
    REDIS_URL: TEST_REDIS_URL,
    APP_SECRET: randomBytes(32).toString('hex'),
    METRICS_TOKEN: randomBytes(32).toString('hex'),
    METRICS_PORT: String(await freePort()),
    PORT: String(await freePort()),
    CONTENT_DIR: `${ROOT}../content`,
    WEB_DIST: `${ROOT}test/fixtures/web`,
    LAB_MANAGER_URL: 'http://127.0.0.1:9',
    AUTH_RATE_LIMIT: '100000',
    API_RATE_LIMIT: '100000',
    IP_RATE_LIMIT: '100000',
    ...extra,
  };
  return {
    vars,
    /** Conexión con el rol propietario, para preparar datos y mirar lo guardado. */
    owner,
    async rows<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      return (await owner.query(sql, params)).rows as T[];
    },
    async drop() {
      await owner.end();
      await admin.query(`DROP DATABASE ${name} WITH (FORCE)`);
      await admin.end();
    },
  };
}
export type TestDatabase = Awaited<ReturnType<typeof createDatabase>>;

export async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

/**
 * Arranca un proceso compilado (dist/), igual que en producción, y espera a
 * que esté listo. `logs` acumula todo lo que escribe.
 */
export async function startProcess(entry: 'main' | 'worker', vars: Record<string, string>) {
  const child = spawn(process.execPath, [`dist/${entry}.js`], {
    cwd: ROOT,
    env: { PATH: process.env.PATH, ...vars },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (d: Buffer) => (logs += d.toString()));
  const kill = () => void child.kill('SIGKILL');
  // Si la prueba falla o se interrumpe, no deja el proceso suelto.
  process.once('exit', kill);
  const exited = new Promise<number | null>((resolve) => child.once('exit', resolve)).finally(() =>
    process.off('exit', kill),
  );
  const ready = `http://127.0.0.1:${vars.METRICS_PORT}/health/ready`;
  await until(async () => {
    if (child.exitCode !== null) throw new Error(`${entry} no ha arrancado:\n${logs}`);
    return (await fetch(ready).catch(() => null))?.ok;
  }, 30_000).catch((err: unknown) => {
    kill();
    throw err;
  });
  return {
    logs: () => logs,
    /** Parada ordenada; devuelve el código de salida. */
    async stop() {
      child.kill('SIGTERM');
      return exited;
    },
  };
}

/** Ejecuta una orden de la línea de órdenes y devuelve su salida y su código. */
export async function cli(vars: Record<string, string>, args: string[], input = '') {
  const child = spawn(process.execPath, ['dist/cli.js', ...args], {
    cwd: ROOT,
    env: { PATH: process.env.PATH, ...vars },
  });
  let output = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (d: Buffer) => (output += d.toString()));
  child.stdin.end(input);
  const code = await new Promise<number | null>((resolve) => child.once('close', resolve));
  return { code, output };
}

export interface TestApi {
  db: TestDatabase;
  url: string;
  logs(): string;
  client(): Client;
  /** Cuenta nueva con la sesión abierta. */
  user(username: string, role?: 'TEACHER' | 'ADMIN'): Promise<Client>;
  close(): Promise<void>;
}

export async function startApi(extra: Record<string, string> = {}): Promise<TestApi> {
  const db = await createDatabase(extra);
  const server = await startProcess('main', db.vars);
  const url = `http://127.0.0.1:${db.vars.PORT}`;
  const client = () => new Client(url);
  return {
    db,
    url,
    logs: server.logs,
    client,
    async user(username, role) {
      const c = client();
      await c.register(username);
      if (role) await db.owner.query('UPDATE users SET role = $1::"Role" WHERE username = $2', [role, username]);
      return c;
    },
    async close() {
      await server.stop();
      await db.drop();
    },
  };
}

/** Navegador de prueba: guarda la cookie y el token CSRF, como hace la interfaz. */
export class Client {
  cookie = '';
  csrf = '';
  id = '';

  constructor(readonly url: string) {}

  private send(test: Test): Test {
    if (this.cookie) void test.set('Cookie', this.cookie);
    return test;
  }
  get(path: string): Test {
    return this.send(request(this.url).get(API + path));
  }
  private write(method: 'post' | 'put' | 'patch' | 'delete', path: string, body?: object): Test {
    const test = this.send(request(this.url)[method](API + path));
    if (this.csrf) void test.set('X-CSRF-Token', this.csrf);
    return body === undefined ? test : test.send(body);
  }
  post = (path: string, body: object = {}) => this.write('post', path, body);
  put = (path: string, body: object = {}) => this.write('put', path, body);
  patch = (path: string, body: object = {}) => this.write('patch', path, body);
  delete = (path: string) => this.write('delete', path);

  /** Envía una petición de acceso y se queda con la sesión que devuelva. */
  async open(test: Test, status: number) {
    const res = await test.expect(status);
    this.cookie = cookieOf(res);
    this.csrf = res.body.csrfToken;
    this.id = res.body.profile.id;
    return res;
  }
  register(username: string, extra: object = {}) {
    return this.open(this.post('/auth/register', { username, password: PASSWORD, ...extra }), 201);
  }
  login(username: string, password = PASSWORD) {
    return this.open(this.post('/auth/login', { username, password }), 200);
  }
}

export const cookieOf = (res: { headers: Record<string, unknown> }): string =>
  ((res.headers['set-cookie'] as string[] | undefined) ?? []).map((c) => c.split(';')[0]).join('; ');

/** Espera a que una condición se cumpla (trabajos en segundo plano). */
type Maybe<T> = T | null | undefined | false;
export async function until<T>(fn: () => Promise<Maybe<T>> | Maybe<T>, ms = 15_000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() > end) throw new Error('No se ha cumplido a tiempo');
    await new Promise((r) => setTimeout(r, 50));
  }
}
