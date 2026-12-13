import { createServer, type IncomingMessage } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';

const read = async (req: IncomingMessage) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return (chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}) as Record<string, unknown>;
};

/**
 * lab-runner de mentira, con su mismo protocolo y también en un socket Unix.
 * Las órdenes no se ejecutan: se anota en qué máquina cayeron.
 */
export async function startFakeLab(token: string) {
  const machines = new Map<string, { owner: string; lab: string; loaded: string | null; session: string }>();
  const commands: { id: string; command: unknown }[] = [];
  const unauthorized: string[] = [];
  /** Cuerpo de cada petición de creación. */
  const created: Record<string, unknown>[] = [];
  /** Resultado de las comprobaciones y respuesta cruda opcional, para simular una máquina manipulada. */
  const state = {
    passed: true,
    raw: null as null | { status?: number; headers?: Record<string, string>; body: string },
  };

  const server = createServer((req, res) => {
    const reply = (body: unknown, status = 200) =>
      res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
    void (async () => {
      const body = await read(req);
      if (req.headers.authorization !== `Bearer ${token}`) {
        unauthorized.push(req.url!);
        return reply({ error: 'No autorizado' }, 401);
      }
      if (req.url === '/v1/labs' && req.method === 'GET')
        return reply([...machines].map(([id, { owner, lab }]) => ({ id, owner, lab, state: 'running' })));
      if (req.url === '/v1/labs') {
        created.push(body);
        for (const [id, m] of machines) if (m.owner === body.owner) machines.delete(id);
        const id = `lab-${randomBytes(8).toString('hex')}`;
        machines.set(id, { owner: body.owner as string, lab: body.lab as string, loaded: null, session: 's0' });
        return reply({ id, owner: body.owner, lab: body.lab, state: 'running' }, 201);
      }
      const [, id = '', action = ''] = /^\/v1\/labs\/(lab-[0-9a-f]{16})(\/.*)?$/.exec(req.url!) ?? [];
      const m = machines.get(id);
      // Como el de verdad: una máquina ajena no se distingue de una que no existe.
      if (!m || m.owner !== req.headers['x-lab-owner']) return reply({ error: 'Laboratorio no encontrado' }, 404);
      if (req.method === 'DELETE') machines.delete(id);
      if (!action.startsWith('/agent/')) return reply({ ok: true });

      const path = action.slice('/agent'.length);
      if (path === '/health') return reply({ lab: m.loaded, loaded_at: 'x', session: m.session });
      if (state.raw) return res.writeHead(state.raw.status ?? 200, state.raw.headers).end(state.raw.body);
      if (/^\/labs\/[^/]+\/reset$/.test(path)) {
        m.loaded = path.split('/')[2]!;
        m.session = `s${Math.random()}`;
        return reply({ ok: true, session: m.session });
      }
      if (path === '/exec') {
        commands.push({ id, command: body.command });
        return reply({ exit_code: 0, stdout: id, stderr: '', timed_out: false, truncated: false, duration_ms: 1 });
      }
      if (path.includes('/checks/')) return reply({ passed: state.passed, message: 'ok\0', details: [] });
      if (path === '/term') return reply({ id: 'a'.repeat(32) });
      if (path.startsWith('/term/')) return reply({ data: id, next: 1, lost: false, closed: false });
      return reply({ error: 'no existe' }, 404);
    })();
  });
  const socket = join(tmpdir(), `cyberforge-${randomBytes(6).toString('hex')}.sock`);
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(socket, resolve));

  return {
    url: `unix:${socket}`,
    machines,
    commands,
    unauthorized,
    created,
    state,
    async stop() {
      server.closeAllConnections();
      await new Promise((r) => server.close(r));
    },
  };
}
