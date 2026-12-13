import type { Request } from 'express';
import type { Role } from '../generated/prisma/client.js';

/** Identidad de la petición, resuelta SIEMPRE a partir de la sesión del servidor. */
export interface Principal {
  userId: string;
  sessionId: string;
  username: string;
  name: string;
  role: Role;
  createdAt: Date;
}

/** Petición de Express con lo que añaden nuestros guards. */
export interface AppRequest extends Request {
  id: string;
  principal?: Principal;
  /** SHA-256 del token de sesión vigente (para derivar el token CSRF). */
  sessionTokenHash?: string;
}

/** Quién y desde dónde: lo que necesita la auditoría. */
export interface RequestMeta {
  requestId?: string;
  ip?: string;
  userAgent?: string;
}

/** IP del cliente; las IPv4 llegan como «::ffff:192.0.2.1» cuando se escucha también en IPv6. */
export const clientIp = (req: Pick<Request, 'ip'>): string | undefined =>
  req.ip?.replace(/^::ffff:(?=\d)/, '').slice(0, 45);

export function requestMeta(req: Request): RequestMeta {
  const id = (req as AppRequest).id;
  return {
    requestId: typeof id === 'string' ? id : undefined,
    ip: clientIp(req),
    userAgent: req.get('user-agent')?.slice(0, 256),
  };
}
