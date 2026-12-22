import { setTimeout as sleep } from 'node:timers/promises';
import { Injectable } from '@nestjs/common';
import { sha256 } from '../common/crypto.js';
import { ProgressRepository } from '../progress/progress.repository.js';
import { isExternalSession } from './evidence.js';
import { type LabAgent, LabRuntime } from './lab-clients.js';

export interface EnvironmentState {
  online: boolean;
  loadedLab: string | null;
  loadedAt: string | null;
  /** '<clave>/<sesión del agente>': identifica la máquina Y su carga concreta. */
  session: string | null;
  /** Identificador de cada máquina viva por alumno; null si no se ha podido consultar. */
  machines: Map<string, string> | null;
}

const MACHINES_TTL_MS = 3_000;
const TOUCH_MS = 30_000;

/** El identificador de carga lo da la máquina, donde el alumno es root: solo se acepta con forma de identificador. */
const sessionOf = (key: string, session: unknown): string | null =>
  typeof session === 'string' && /^[\w.-]{1,80}$/.test(session) ? `${key}/${session}` : null;

/** Clave de la máquina: una por usuario, no por navegador. */
export const labKey = (userId: string): string => sha256(`profile:${userId}`).slice(0, 24);

/**
 * Máquina de laboratorio de cada usuario (como mucho una). Un laboratorio está
 * «listo» solo si SU máquina lo tiene cargado; en cualquier otro caso (otro
 * laboratorio, máquina destruida por inactividad) hay que iniciarlo de nuevo.
 */
@Injectable()
export class LabEnvironmentService {
  private machines: { at: number; value: Promise<Map<string, string>> } | null = null;
  private readonly touched = new Map<string, number>();

  constructor(
    private readonly runtime: LabRuntime,
    private readonly progress: ProgressRepository,
  ) {}

  /** Caché breve y compartida, también de los fallos: un gestor caído no frena cada petición. */
  private liveMachines(): Promise<Map<string, string>> {
    if (!this.machines || Date.now() - this.machines.at > MACHINES_TTL_MS) {
      const value = this.runtime
        .listLabs()
        .then((list) => new Map(list.filter((l) => l.state === 'running').map((l) => [l.owner, l.id])));
      value.catch(() => undefined);
      this.machines = { at: Date.now(), value };
    }
    return this.machines.value;
  }

  async status(userId: string): Promise<EnvironmentState> {
    const key = labKey(userId);
    const idle = { loadedLab: null, loadedAt: null, session: null };
    const machines = await this.liveMachines().catch(() => null);
    if (!machines) return { online: false, machines, ...idle };
    const id = machines.get(key);
    if (!id) return { online: true, machines, ...idle };
    try {
      const h = await this.runtime.agent(key, id).health();
      return {
        online: true,
        machines,
        loadedLab: h.lab,
        loadedAt: h.loaded_at,
        session: sessionOf(key, h.session),
      };
    } catch {
      // Existe pero su agente no responde (p. ej. un cortafuegos que aún no se
      // ha revertido): no disponible por ahora, sin caducar nada.
      return { online: false, machines, ...idle };
    }
  }

  /** Estado actual, descartando las comprobaciones de máquinas que ya no existen. */
  async sync(userId: string): Promise<EnvironmentState> {
    const env = await this.status(userId);
    if (env.online && env.machines) {
      const key = labKey(userId);
      await this.progress.expireSessions(userId, (labId, session) => {
        if (isExternalSession(session)) return true;
        const owner = session.split('/')[0]!;
        return owner === key ? env.loadedLab === labId && env.session === session : env.machines!.has(owner);
      });
    }
    return env;
  }

  isReady(env: EnvironmentState, labId: string): boolean {
    return env.online && env.loadedLab === labId && env.session !== null;
  }

  /** Vista pública: los identificadores de la máquina se quedan en el servidor. */
  view(env: EnvironmentState, labId?: string) {
    return {
      online: env.online,
      loadedLab: env.loadedLab,
      loadedAt: env.loadedAt,
      ready: labId ? this.isReady(env, labId) : undefined,
    };
  }

  /** Crea una máquina NUEVA (la anterior se destruye) y carga el laboratorio. */
  async prepare(userId: string, labId: string): Promise<{ ok: boolean; output?: string; session: string | null }> {
    const key = labKey(userId);
    const { id } = await this.runtime.createLab(key, labId);
    this.machines = null;
    const agent = this.runtime.agent(key, id);
    const deadline = Date.now() + 60_000;
    for (;;) {
      try {
        await agent.health();
        break;
      } catch (err) {
        if (Date.now() > deadline) throw err;
        await sleep(500);
      }
    }
    const result = await agent.reset(labId);
    return {
      ok: result.ok === true,
      output: result.output,
      session: sessionOf(key, result.session),
    };
  }

  /** Agente de la máquina del usuario, o null si no tiene. Aplaza su limpieza por inactividad. */
  async agentFor(userId: string): Promise<LabAgent | null> {
    const key = labKey(userId);
    const id = (await this.liveMachines()).get(key);
    if (!id) return null;
    const now = Date.now();
    if (now - (this.touched.get(key) ?? 0) > TOUCH_MS) {
      for (const [k, at] of this.touched) if (now - at > TOUCH_MS) this.touched.delete(k);
      this.touched.set(key, now);
      this.runtime.touchLab(key, id).catch(() => undefined);
    }
    return this.runtime.agent(key, id);
  }

  async destroy(userId: string): Promise<void> {
    const key = labKey(userId);
    // Sin la caché: una máquina recién creada aún no estaría en ella.
    const own = (await this.runtime.listLabs()).filter((l) => l.owner === key);
    await Promise.all(own.map((l) => this.runtime.destroyLab(key, l.id)));
    this.machines = null;
  }
}
