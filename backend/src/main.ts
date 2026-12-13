import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { createApp } from './app.js';
import { AppConfig, ConfigError } from './config/app-config.js';

async function main() {
  const app = await createApp();
  const { port, publicUrl } = app.get(AppConfig);
  await app.listen(port);
  // Por encima del tiempo que los proxies suelen reutilizar una conexión.
  app.getHttpServer().keepAliveTimeout = 65_000;
  new Logger('CyberForge').log(`API en el puerto ${port}; dirección pública ${publicUrl.origin}`);
}

main().catch((err: unknown) => {
  // Un error de configuración se explica; el resto, con su traza.
  process.stderr.write(
    `${err instanceof ConfigError ? `Configuración no válida: ${err.message}` : String((err as Error).stack ?? err)}\n`,
  );
  process.exit(1);
});
