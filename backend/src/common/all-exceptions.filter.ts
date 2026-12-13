import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { Prisma } from '../generated/prisma/client.js';
import type { AppRequest } from './request.js';

export interface ErrorBody {
  statusCode: number;
  /** Código estable para el cliente; el mensaje es para la persona. */
  code: string;
  message: string;
  /** Detalle de validación, si procede. */
  details?: string[];
  requestId?: string;
}

const GENERIC: Record<number, string> = {
  400: 'La petición no es válida.',
  401: 'Inicia sesión para continuar.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No encontrado.',
  405: 'Método no permitido.',
  409: 'La operación entra en conflicto con el estado actual.',
  413: 'La petición es demasiado grande.',
  415: 'Tipo de contenido no admitido.',
  429: 'Demasiadas peticiones. Espera un momento.',
  503: 'Servicio no disponible por ahora.',
};

/**
 * Punto único de salida de los errores. Al cliente solo llega lo que se ha
 * escrito para él: cualquier otra excepción es un 500 genérico con el
 * identificador de la petición, y el detalle queda en el registro.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('HTTP');

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req = http.getRequest<AppRequest>();
    const res = http.getResponse<Response>();
    const body = this.toBody(exception);
    body.requestId = typeof req.id === 'string' ? req.id : undefined;
    if (body.statusCode >= 500 && !(exception instanceof HttpException)) {
      this.logger.error({ err: exception, requestId: body.requestId }, 'Error no controlado');
    }
    if (res.headersSent) {
      res.end();
      return;
    }
    res.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ErrorBody {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const response = exception.getResponse();
      const raw =
        typeof response === 'object'
          ? (response as { message?: unknown; code?: unknown; details?: unknown })
          : { message: response };
      const own = typeof raw.code === 'string';
      return {
        statusCode,
        code: own ? (raw.code as string) : (HttpStatus[statusCode] ?? 'ERROR'),
        // Los mensajes internos de Nest (en inglés) no salen: solo los nuestros.
        message: own && typeof raw.message === 'string' ? raw.message : (GENERIC[statusCode] ?? 'Error'),
        details: Array.isArray(raw.details) ? (raw.details as string[]) : undefined,
      };
    }
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002')
        return { statusCode: 409, code: 'CONFLICT', message: 'Ya existe un registro con esos datos.' };
      if (exception.code === 'P2025') return { statusCode: 404, code: 'NOT_FOUND', message: 'No encontrado.' };
      // Conflicto de escritura o interbloqueo: se puede reintentar.
      if (exception.code === 'P2034')
        return { statusCode: 409, code: 'CONFLICT', message: 'Otra operación se ha adelantado. Inténtalo de nuevo.' };
    }
    // Errores de los analizadores de Express (http-errors): JSON mal formado, cuerpo enorme…
    const status = (exception as { status?: unknown } | null)?.status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      const message =
        (exception as { type?: string }).type === 'entity.parse.failed'
          ? 'JSON inválido.'
          : (GENERIC[status] ?? 'La petición no es válida.');
      return { statusCode: status, code: HttpStatus[status] ?? 'BAD_REQUEST', message };
    }
    return { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Error interno del servidor.' };
  }
}
