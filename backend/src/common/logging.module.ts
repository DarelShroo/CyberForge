import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { LoggerModule } from 'nestjs-pino';
import { AppConfig } from '../config/app-config.js';
import { type AppRequest, clientIp } from './request.js';

const REQUEST_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * Registro JSON por la salida estándar (lo recoge Loki). De cada petición se
 * guarda lo justo: ni cuerpo, ni cabeceras, ni la parte de consulta de la URL.
 */
export const LoggingModule = LoggerModule.forRootAsync({
  inject: [AppConfig],
  useFactory: (config: AppConfig) => ({
    pinoHttp: {
      level: config.logLevel,
      base: undefined,
      timestamp: () => `,"time":"${new Date().toISOString()}"`,
      formatters: { level: (label: string) => ({ level: label }) },
      transport: config.env === 'development' ? { target: 'pino-pretty', options: { singleLine: true } } : undefined,
      // Red de seguridad por si algún día se registra un objeto con secretos.
      redact: {
        paths: [
          'password',
          'current',
          'token',
          'cookie',
          'authorization',
          'passwordHash',
          'req.headers',
          'res.headers',
          '*.password',
          '*.token',
          '*.cookie',
          '*.authorization',
          '*.passwordHash',
        ],
        censor: '[oculto]',
      },
      genReqId: (req: IncomingMessage, res: ServerResponse) => {
        const given = req.headers['x-request-id'];
        const id = typeof given === 'string' && REQUEST_ID_RE.test(given) ? given : randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      serializers: {
        req: (req: { id: string; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url.split('?')[0],
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
      // Se llama al empezar y al terminar; la identidad solo se conoce al final.
      customProps: (req: IncomingMessage, res: ServerResponse) => {
        if (!res.writableEnded) return {};
        const { principal } = req as AppRequest;
        return { ip: clientIp(req as AppRequest), userId: principal?.userId };
      },
      customLogLevel: (_req: IncomingMessage, res: ServerResponse, err?: Error) =>
        err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
      autoLogging: { ignore: (req: IncomingMessage) => /^\/(health|assets)(\/|$)/.test(req.url ?? '') },
      quietReqLogger: true,
    },
  }),
});
