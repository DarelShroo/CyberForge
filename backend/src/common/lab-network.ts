import type { Socket } from 'node:net';

const plain = (address: string | undefined) => (address ?? '').replace(/^::ffff:/, '');

/**
 * ¿Llega la conexión desde una red de laboratorio? No debería ser posible: los
 * laboratorios no tienen ruta hacia la API ni hacia el equipo. Es una segunda
 * barrera por si una red mal configurada los uniera. Se mira el socket (nunca
 * una cabecera) y sus dos extremos.
 */
export function isFromLab(socket: Socket, labPool: string): boolean {
  const prefix = `${labPool}.`;
  return plain(socket.remoteAddress).startsWith(prefix) || plain(socket.localAddress).startsWith(prefix);
}
