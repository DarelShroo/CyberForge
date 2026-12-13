import { join } from 'node:path';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { static as serveStatic, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { CSRF_HEADER } from './common/guards/csrf.guard.js';
import { isFromLab } from './common/lab-network.js';
import { createValidationPipe } from './common/validation.pipe.js';
import { AppConfig } from './config/app-config.js';
import { MetricsService } from './metrics/metrics.service.js';

export const API_PREFIX = 'api/v1';
const BODY_LIMIT = '32kb';

/** Construye la aplicación HTTP completa (la usan el arranque y las pruebas). */
export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    bodyParser: false,
    forceCloseConnections: true,
  });
  app.useLogger(app.get(Logger));
  app.flushLogs();
  const config = app.get(AppConfig);

  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy.length ? config.trustProxy : false);

  // Lo primero de todo: desde una máquina de laboratorio no se usa la plataforma.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (!isFromLab(req.socket, config.labPool)) return next();
    res
      .status(403)
      .json({ statusCode: 403, code: 'FORBIDDEN', message: 'Acceso denegado desde el entorno de laboratorio.' });
  });
  app.use(app.get(MetricsService).middleware);
  app.use(securityHeaders(config));
  app.use((_req: Request, res: Response, next: NextFunction) => {
    // La interfaz no usa ninguna de estas funciones del navegador (sí el portapapeles, al copiar órdenes).
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(), payment=(), usb=()');
    next();
  });
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    // Respuestas con datos personales: ni el navegador ni el proxy las guardan.
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.enableCors({
    origin: [...config.allowedOrigins],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', CSRF_HEADER, 'X-Request-Id'],
    maxAge: 600,
  });
  // Solo JSON: un formulario de otra página no puede construir una petición válida.
  app.useBodyParser('json', { limit: BODY_LIMIT });

  app.setGlobalPrefix(API_PREFIX, { exclude: ['health', 'health/*path'] });
  app.useGlobalPipes(createValidationPipe());
  app.enableShutdownHooks();
  if (config.swagger) setupSwagger(app);
  serveInterface(app, config.webDist);
  return app;
}

function securityHeaders(config: AppConfig) {
  return helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        styleSrc: ["'self'"],
        scriptSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    strictTransportSecurity: config.secure ? { maxAge: 31_536_000, includeSubDomains: false } : false,
    referrerPolicy: { policy: 'no-referrer' },
  });
}

/** Documentación interactiva en /api/docs. Desactivada por defecto en producción. */
function setupSwagger(app: NestExpressApplication) {
  // La página de Swagger necesita estilos e imágenes propios que la CSP general no admite.
  app.use('/api/docs', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    );
    next();
  });
  const document = new DocumentBuilder()
    .setTitle('CyberForge API')
    .setDescription(
      'Sesión por cookie HttpOnly. Las peticiones que modifican datos llevan en X-CSRF-Token el token que devuelve GET /auth/status.',
    )
    .setVersion('2.0')
    .addCookieAuth(app.get(AppConfig).secure ? '__Host-cf_session' : 'cf_session')
    .addApiKey({ type: 'apiKey', in: 'header', name: 'X-CSRF-Token' }, 'csrf')
    .addSecurityRequirements('cookie')
    .addSecurityRequirements('csrf')
    .build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, document));
}

/**
 * Interfaz compilada (Vue). Los recursos con hash en el nombre se guardan un
 * año; index.html se revalida siempre. La navegación va en el fragmento (#),
 * así que no hace falta redirigir rutas desconocidas.
 */
function serveInterface(app: NestExpressApplication, dist: string) {
  app.use(
    '/assets',
    serveStatic(join(dist, 'assets'), { maxAge: '1y', immutable: true, dotfiles: 'ignore', index: false }),
  );
  app.use(
    serveStatic(dist, {
      dotfiles: 'ignore',
      setHeaders: (res, file) => {
        if (file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );
}
