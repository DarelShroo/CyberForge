import { randomUUID } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import { Injectable } from '@nestjs/common';
import { AppError, notFound, unavailable } from '../common/errors.js';
import { AppConfig } from '../config/app-config.js';

/** Respuesta más grande que se acepta de una máquina: el alumno es root en ella. */
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const LAB_ID_RE = /^lab-[0-9a-f]{16}$/;

interface Call {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  body?: unknown;
  timeoutMs: number;
  /** Alumno dueño de la máquina: el gestor comprueba que es suya. */
  owner?: string;
  /** Mensaje si no hay respuesta. */
  unavailable: string;
}

/**
 * Petición al gestor, por su socket Unix (LAB_MANAGER_URL=unix:/ruta) o por HTTP
 * en las pruebas. No sigue redirecciones y corta las respuestas enormes: parte
 * de lo que llega lo ha escrito una máquina en la que el alumno es root.
 */
function send(
  config: AppConfig,
  { method, path, body, timeoutMs, owner }: Call,
): Promise<{ status: number; data: unknown }> {
  const { labManagerUrl, labManagerToken } = config;
  const target = labManagerUrl.startsWith('unix:') ? { socketPath: labManagerUrl.slice(5) } : null;
  const payload = body === undefined ? undefined : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const options = {
      method,
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Authorization: `Bearer ${labManagerToken}`,
        ...(owner && { 'X-Lab-Owner': owner }),
        ...(payload !== undefined && {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        }),
      },
    };
    const req = target
      ? httpRequest({ ...options, ...target, path, host: 'lab-runner' })
      : httpRequest(new URL(path, labManagerUrl), options);
    req.on('error', reject);
    req.on('response', (res) => {
      const chunks: Buffer[] = [];
      let size = 0;
      res.on('error', reject);
      res.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > MAX_RESPONSE_BYTES) req.destroy(new Error('Respuesta demasiado grande'));
        else chunks.push(chunk);
      });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode ?? 502, data: JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') });
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      });
    });
    req.end(payload);
  });
}

async function request<T>(config: AppConfig, call: Call): Promise<T> {
  let status: number;
  let data: unknown;
  try {
    ({ status, data } = await send(config, call));
  } catch {
    throw unavailable(call.unavailable);
  }
  if (status >= 200 && status < 300) return data as T;
  const text = (data as { error?: unknown } | null)?.error;
  const error = typeof text === 'string' ? text.slice(0, 300) : 'El laboratorio ha devuelto un error.';
  // 502: el gestor no llega al agente. 3xx: nunca se sigue.
  if (status === 502 || status < 400) throw unavailable(call.unavailable);
  if (status === 503) throw unavailable(error);
  if (status === 404) throw notFound(error);
  throw new AppError(status >= 500 ? 502 : status, 'LAB_ERROR', error);
}

// ---------------------------------------------------------------- gestor

/** Máquina de laboratorio tal como la describe el gestor. */
export interface LabMachine {
  id: string;
  /** Clave del alumno (ver labKey). */
  owner: string;
  lab: string;
  state: 'running' | 'stopped' | 'exited';
}

/**
 * Lo que la API necesita de un motor de laboratorios. No dice nada de cómo se
 * ejecutan: imagen, red, privilegios y límites los decide el gestor.
 */
export abstract class LabRuntime {
  abstract listLabs(): Promise<LabMachine[]>;
  /** Crea una máquina NUEVA para el alumno; la que tuviera se destruye. */
  abstract createLab(owner: string, labId: string): Promise<LabMachine>;
  /** Aplaza la limpieza por inactividad. */
  abstract touchLab(owner: string, id: string): Promise<unknown>;
  abstract destroyLab(owner: string, id: string): Promise<unknown>;
  /** Agente de UNA máquina, siempre a través del gestor. */
  abstract agent(owner: string, id: string): LabAgent;
}

const NO_MANAGER = 'El gestor de laboratorios no responde. Vuelve a intentarlo en unos minutos.';

/** Cliente de lab-runner, el único servicio con acceso al motor de ejecución. */
@Injectable()
export class LabRunnerClient extends LabRuntime {
  constructor(private readonly config: AppConfig) {
    super();
  }

  private call<T>(call: Omit<Call, 'unavailable'>): Promise<T> {
    return request<T>(this.config, { ...call, unavailable: NO_MANAGER });
  }
  private path(id: string, action = ''): string {
    if (!LAB_ID_RE.test(id)) throw unavailable(NO_AGENT);
    return `/v1/labs/${id}${action}`;
  }

  listLabs(): Promise<LabMachine[]> {
    return this.call({ method: 'GET', path: '/v1/labs', timeoutMs: 5_000 });
  }
  createLab(owner: string, labId: string): Promise<LabMachine> {
    // El gestor reconoce una petición repetida por su requestId.
    const body = { owner, lab: labId, requestId: randomUUID() };
    return this.call({ method: 'POST', path: '/v1/labs', timeoutMs: 90_000, body });
  }
  touchLab(owner: string, id: string): Promise<unknown> {
    return this.call({ method: 'POST', path: this.path(id, '/touch'), timeoutMs: 5_000, owner });
  }
  destroyLab(owner: string, id: string): Promise<unknown> {
    return this.call({ method: 'DELETE', path: this.path(id), timeoutMs: 60_000, owner });
  }
  agent(owner: string, id: string): LabAgent {
    const base = this.path(id, '/agent');
    return new LabAgent((method, path, body, timeoutMs) =>
      request(this.config, { method, path: `${base}${path}`, body, timeoutMs, owner, unavailable: NO_AGENT }),
    );
  }
}

// ------------------------------------------------- agente de una máquina

export interface ExecResult {
  exit_code: number;
  stdout: string;
  stderr: string;
  timed_out: boolean;
  truncated: boolean;
  duration_ms: number;
  firewall_changed?: boolean;
  firewall_confirmed?: boolean;
}
export interface TerminalOutput {
  data: string;
  next: number;
  lost: boolean;
  closed: boolean;
  reason: string | null;
  exit_code: number | null;
  firewall_pending?: boolean;
  firewall_confirmed?: boolean;
}
export interface CheckOutcome {
  passed: boolean;
  message: string;
  details: string[];
}

const NO_AGENT = 'Tu máquina de laboratorio no responde. Pulsa "Reiniciar laboratorio" para crear una nueva.';

type AgentTransport = (method: 'GET' | 'POST', path: string, body: unknown, timeoutMs: number) => Promise<unknown>;

/**
 * Cliente del agente de UNA máquina. La API no tiene conexión de red con los
 * laboratorios: cada petición pasa por el gestor, que comprueba de quién es.
 */
export class LabAgent {
  constructor(private readonly transport: AgentTransport) {}

  private call<T>(method: 'GET' | 'POST', path: string, body?: unknown, timeoutMs = 20_000): Promise<T> {
    return this.transport(method, path, body, timeoutMs) as Promise<T>;
  }

  health(): Promise<{ lab: string | null; loaded_at: string | null; session: string | null }> {
    return this.call('GET', '/health', undefined, 3_000);
  }
  reset(labId: string): Promise<{ ok: boolean; output?: string; session?: string | null }> {
    return this.call('POST', `/labs/${labId}/reset`, {}, 70_000);
  }

  /**
   * «Commit confirmed»: si el alumno ha cambiado el cortafuegos, una petición
   * nueva demuestra que la plataforma sigue llegando a la máquina; si no
   * llega, el agente restaura las reglas anteriores.
   */
  private confirm(): Promise<boolean> {
    return this.call('POST', '/confirm', {}, 4_000).then(
      () => true,
      () => false,
    );
  }

  async exec(command: string): Promise<ExecResult> {
    const result = await this.call<ExecResult>('POST', '/exec', { command }, 25_000);
    if (result.firewall_changed) result.firewall_confirmed = await this.confirm();
    return result;
  }

  async check(labId: string, script: string): Promise<CheckOutcome> {
    const r = await this.call<Record<string, unknown>>('POST', `/labs/${labId}/checks/${script}`, {}, 70_000);
    return {
      passed: r.passed === true,
      message: typeof r.message === 'string' ? r.message.slice(0, 2_000).replaceAll('\0', '') : '',
      details: Array.isArray(r.details) ? r.details.filter((d) => typeof d === 'string').slice(0, 100) : [],
    };
  }

  // Terminal interactiva (PTY): la salida se obtiene por sondeo largo.
  openTerminal(cols: number, rows: number): Promise<{ id: string }> {
    return this.call('POST', '/term', { cols, rows }, 10_000);
  }
  terminalInput(id: string, data: string): Promise<unknown> {
    return this.call('POST', `/term/${id}/input`, { data }, 10_000);
  }
  resizeTerminal(id: string, cols: number, rows: number): Promise<unknown> {
    return this.call('POST', `/term/${id}/resize`, { cols, rows }, 10_000);
  }
  closeTerminal(id: string): Promise<unknown> {
    return this.call('POST', `/term/${id}/close`, {}, 10_000);
  }
  async terminalOutput(id: string, since: number): Promise<TerminalOutput> {
    const result = await this.call<TerminalOutput>('GET', `/term/${id}/output?since=${since}`, undefined, 30_000);
    if (result.firewall_pending) result.firewall_confirmed = await this.confirm();
    return result;
  }
}
