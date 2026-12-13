import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { type Client, freePort, PASSWORD, startApi, startProcess, type TestApi, until } from '../support/harness.js';
import { REPO } from '../support/content.js';

/** API y worker como procesos separados, unidos solo por PostgreSQL y Redis, y un SMTP mínimo que guarda lo que recibe. */
interface Mail {
  to: string;
  text: string;
}
const inbox: Mail[] = [];
let rejecting = false;
function startSmtp(port: number): Promise<Server> {
  const server = createServer((socket) => {
    let to = '';
    let data: string | null = null;
    let buffer = '';
    const say = (line: string) => void socket.write(`${line}\r\n`);
    say('220 prueba');
    socket.on('error', () => undefined);
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      for (let i = buffer.indexOf('\r\n'); i >= 0; i = buffer.indexOf('\r\n')) {
        const line = buffer.slice(0, i);
        buffer = buffer.slice(i + 2);
        if (data !== null) {
          if (line === '.') {
            // quoted-printable: se deshacen los cortes de línea y los códigos.
            const text = Buffer.from(
              data
                .replace(/=\n/g, '')
                .replace(/=([0-9A-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16))),
              'latin1',
            ).toString('utf8');
            inbox.push({ to, text });
            data = null;
            say('250 ok');
          } else data += `${line}\n`;
        } else if (/^RCPT/i.test(line)) {
          to = /<(.+)>/.exec(line)![1]!;
          say(rejecting ? `451 ahora no <${to}>` : '250 ok');
        } else if (/^DATA/i.test(line)) {
          data = '';
          say('354 adelante');
        } else if (/^QUIT/i.test(line)) {
          say('221 adiós');
          socket.end();
        } else say('250 ok');
      }
    });
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

let api: TestApi;
let worker: Awaited<ReturnType<typeof startProcess>>;
let workerVars: Record<string, string>;
let smtp: Server;
let content: string;
let admin: Client;
beforeAll(async () => {
  const port = await freePort();
  smtp = await startSmtp(port);
  content = await mkdtemp(join(tmpdir(), 'cf-content-'));
  await cp(join(REPO, 'content'), content, { recursive: true });
  api = await startApi({
    MAIL_TRANSPORT: 'smtp',
    SMTP_URL: `smtp://127.0.0.1:${port}`,
    CONTENT_DIR: content,
    CONTENT_SYNC_SECONDS: '0',
  });
  workerVars = { ...api.db.vars, METRICS_PORT: String(await freePort()) };
  worker = await startProcess('worker', workerVars);
  admin = await api.user('jefa', 'ADMIN');
}, 120_000);
afterAll(async () => {
  await worker.stop();
  await api.close();
  smtp.close();
  await rm(content, { recursive: true, force: true });
});

const mailTo = (to: string, about: RegExp) => until(() => inbox.find((m) => m.to === to && about.test(m.text)));
const tokenIn = (m: Mail, route: string) => new RegExp(`/#/${route}\\?token=([a-f0-9]{64})`).exec(m.text)![1]!;

describe('correo', () => {
  test('verificar la dirección, recuperar la contraseña y aviso de cambio', async () => {
    const c = await api.user('ana');
    await c.put('/auth/email', { email: 'ana@example.test', password: 'no es esta' }).expect(403);
    expect((await c.put('/auth/email', { email: 'Ana@Example.test', password: PASSWORD }).expect(200)).body).toEqual({
      pending: true,
    });
    expect((await c.get('/auth/me')).body.email).toBeNull(); // hasta que no se confirma, nada

    const verify = tokenIn(await mailTo('ana@example.test', /confirmar/), 'verificar');
    await api.client().post('/auth/email/verify', { token: verify }).expect(200);
    await api.client().post('/auth/email/verify', { token: verify }).expect(400);
    expect((await c.get('/auth/me')).body.email).toBe('ana@example.test');

    await api.client().post('/auth/password/forgot', { identifier: 'ana@example.test' }).expect(202);
    const reset = tokenIn(await mailTo('ana@example.test', /restablecer/), 'restablecer');
    await api.client().post('/auth/password/reset', { token: reset, password: 'una frase recuperada' }).expect(200);
    await c.get('/auth/me').expect(401);
    await mailTo('ana@example.test', /Se ha cambiado la contraseña/);
    await api.client().login('ana@example.test', 'una frase recuperada');
  });

  test('quien no existe, o no tiene correo, recibe la misma respuesta y nadie recibe nada', async () => {
    await api.user('sincorreo');
    const before = inbox.length;
    const replies = [];
    for (const identifier of ['nadie@example.test', 'nadie', 'sincorreo']) {
      const res = await api.client().post('/auth/password/forgot', { identifier }).expect(202);
      replies.push(res.text);
    }
    expect(new Set(replies).size).toBe(1);
    await until(async () => {
      const { mail } = (await admin.get('/admin/queues').expect(200)).body;
      return mail.waiting + mail.active === 0;
    });
    expect(inbox.slice(before)).toEqual([]);
  });

  test('no se puede usar para apropiarse del correo de otra cuenta', async () => {
    const c = await api.user('copiona');
    const before = inbox.length;
    expect((await c.put('/auth/email', { email: 'ana@example.test', password: PASSWORD }).expect(200)).body).toEqual({
      pending: true,
    });
    await until(async () => (await admin.get('/admin/queues')).body.mail.waiting === 0);
    await new Promise((r) => setTimeout(r, 300));
    expect(inbox).toHaveLength(before);
  });

  test('repetir la petición no envía más correos', async () => {
    const before = inbox.length;
    for (let i = 0; i < 5; i++) await api.client().post('/auth/password/forgot', { identifier: 'ana' }).expect(202);
    await until(() => inbox.length > before);
    await new Promise((r) => setTimeout(r, 500));
    expect(inbox).toHaveLength(before + 1);
  });

  test('si el servidor de correo falla, el trabajo se reintenta más tarde', async () => {
    await api.user('bea');
    await api.db.owner.query(
      "UPDATE users SET email = 'bea@example.test', email_verified_at = now() WHERE username = 'bea'",
    );
    rejecting = true;
    await api.client().post('/auth/password/forgot', { identifier: 'bea' }).expect(202);
    await until(async () => (await admin.get('/admin/queues')).body.mail.delayed === 1);
    rejecting = false;
    const before = inbox.length;
    await until(() => inbox.length > before, 20_000);
  });
});

describe('publicación de contenido', () => {
  const topicFile = () => join(content, 'subjects/network-system-hardening/subject.json');

  test('un cambio se publica y la API lo sirve sin reiniciar', async () => {
    const raw = await readFile(topicFile(), 'utf8');
    const subject = JSON.parse(raw) as { title: string };
    await writeFile(topicFile(), JSON.stringify({ ...subject, title: 'Título cambiado' }));
    await admin.post('/admin/content/sync').expect(202);
    await until(async () => (await admin.get('/subjects/network-system-hardening')).body.title === 'Título cambiado');
    expect((await admin.get('/admin/content/revisions')).body.total).toBe(2);
    await writeFile(topicFile(), raw);
  });

  test('contenido no válido: no se publica, queda constancia y se puede reintentar', async () => {
    const raw = await readFile(topicFile(), 'utf8');
    await writeFile(topicFile(), JSON.stringify({ ...(JSON.parse(raw) as object), title: '' }));
    await admin.post('/admin/content/sync').expect(202);
    const failure = await until(
      async () => (await admin.get('/admin/job-failures')).body.items[0] as { jobId: string; error: string },
    );
    expect(failure.error).toMatch(/problema/);
    await admin.get('/subjects/network-system-hardening').expect(200);
    expect((await admin.get('/admin/content/revisions')).body.total).toBe(2);

    await writeFile(topicFile(), raw);
    await admin.post(`/admin/queues/content/failed/${failure.jobId}/retry`).expect(200);
    await until(async () => (await admin.get('/admin/content/revisions')).body.total === 3);
    await admin.post('/admin/queues/content/failed/no-existe/retry').expect(404);
  });
});

test('métricas: con token, en un puerto aparte, y con lo que pide el panel', async () => {
  const url = `http://127.0.0.1:${api.db.vars.METRICS_PORT}/metrics`;
  expect((await fetch(url)).status).toBe(401);
  expect((await fetch(url, { headers: { Authorization: 'Bearer no' } })).status).toBe(401);
  const read = async (port: string) =>
    (
      await fetch(`http://127.0.0.1:${port}/metrics`, {
        headers: { Authorization: `Bearer ${api.db.vars.METRICS_TOKEN}` },
      })
    ).text();
  const text = await read(api.db.vars.METRICS_PORT);
  for (const pattern of [
    /http_requests_total|http_request_duration/,
    /dependency_up\{[^}]*postgres|dependency_up\{[^}]*database/,
    /dependency_up\{[^}]*redis/,
    /queue_jobs\{/,
  ])
    expect(text).toMatch(pattern);
  expect(text).not.toMatch(/ana@example|username/);
  expect(await read(workerVars.METRICS_PORT!)).toMatch(/job/);
});

test('el registro del worker no lleva enlaces, direcciones ni tokens', () => {
  expect(worker.logs()).not.toMatch(/token=|@example\.test|una frase/);
});
