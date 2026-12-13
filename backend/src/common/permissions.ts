import type { Role } from '../generated/prisma/client.js';

/**
 * Permisos de la aplicación y qué rol tiene cada uno. Está en código (y no en
 * tablas) porque los permisos son los que comprueba el propio código: así se
 * revisan en cada cambio y nadie puede ampliarlos desde una petición.
 */
export const PERMISSIONS = [
  'learn', // estudiar: contenido, progreso propio, laboratorios propios
  'students:read', // consultar el progreso de los alumnos (solo lectura)
  'users:read',
  'users:write',
  'audit:read',
  'system:manage', // contenido, colas y trabajos
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  STUDENT: ['learn'],
  TEACHER: ['learn', 'students:read'],
  ADMIN: PERMISSIONS,
};

export const roleHas = (role: Role, permission: Permission): boolean => ROLE_PERMISSIONS[role].includes(permission);
