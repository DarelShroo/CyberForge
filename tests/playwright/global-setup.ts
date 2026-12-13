import { request, type FullConfig } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Todas las pruebas de interfaz actúan como UN mismo alumno: aquí se crea su
 * perfil (o se entra si ya existe, con REUSE=1) y se guarda la sesión, que
 * comparten todas las pruebas (y con ella su máquina de laboratorio).
 */
export const USER = { username: 'alumno-ui', password: 'clave-de-pruebas-ui', name: 'Alumno de pruebas' };
export const STATE = path.join(__dirname, '..', '..', 'test-results', 'auth-state.json');

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0].use.baseURL!;
  const ctx = await request.newContext({ baseURL });
  let res = await ctx.post('/api/v1/auth/login', { data: { username: USER.username, password: USER.password } });
  if (res.status() === 401) res = await ctx.post('/api/v1/auth/register', { data: USER });
  if (!res.ok()) throw new Error(`No se pudo crear el perfil de pruebas: ${res.status()} ${await res.text()}`);
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  await ctx.storageState({ path: STATE });
  await ctx.dispose();
}
