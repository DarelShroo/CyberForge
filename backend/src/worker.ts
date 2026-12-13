import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { ConfigError } from './config/app-config.js';
import { WorkerModule } from './worker.module.js';

async function main() {
  const app = await NestFactory.createApplicationContext(WorkerModule, { bufferLogs: true });
  const logger = app.get(Logger);
  app.useLogger(logger);
  app.flushLogs();
  // Al recibir SIGTERM, BullMQ termina los trabajos en curso antes de salir.
  app.enableShutdownHooks();
  logger.log('Worker en marcha', 'CyberForge');
}

main().catch((err: unknown) => {
  process.stderr.write(
    `${err instanceof ConfigError ? `Configuración no válida: ${err.message}` : String((err as Error).stack ?? err)}\n`,
  );
  process.exit(1);
});
