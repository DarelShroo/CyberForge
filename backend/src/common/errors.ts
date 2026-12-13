import { HttpException } from '@nestjs/common';

/**
 * Error destinado al usuario: su mensaje se muestra tal cual. El filtro global
 * sustituye por un texto genérico cualquier excepción que no lleve `code`.
 */
export class AppError extends HttpException {
  constructor(status: number, code: string, message: string, details?: string[]) {
    super({ code, message, details }, status);
  }
}

export const badRequest = (message: string, details?: string[]) => new AppError(400, 'BAD_REQUEST', message, details);
export const unauthorized = (message = 'Inicia sesión para continuar.') => new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'No tienes permiso para hacer esto.') => new AppError(403, 'FORBIDDEN', message);
export const notFound = (message = 'No encontrado.') => new AppError(404, 'NOT_FOUND', message);
export const conflict = (message: string) => new AppError(409, 'CONFLICT', message);
export const tooMany = (message = 'Demasiadas peticiones. Espera un momento.') =>
  new AppError(429, 'TOO_MANY_REQUESTS', message);
export const unavailable = (message: string) => new AppError(503, 'SERVICE_UNAVAILABLE', message);
