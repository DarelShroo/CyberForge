import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { safeEqual } from '../common/crypto.js';
import { isFromLab } from '../common/lab-network.js';
import { AppConfig } from '../config/app-config.js';
import { HealthService } from '../health/health.service.js';
import { MetricsService } from './metrics.service.js';

/**
 * Servidor interno, en un puerto aparte del público: métricas (con token) y
 * estado del proceso (para el healthcheck del worker, que no sirve HTTP).
 */
@Injectable()
export class MetricsServer implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(MetricsServer.name);
  private server: Server;

  constructor(
    private readonly config: AppConfig,
    private readonly metrics: MetricsService,
    private readonly health: HealthService,
  ) {}

  get port(): number {
    return (this.server.address() as AddressInfo).port;
  }

  async onApplicationBootstrap() {
    this.server = createServer((req, res) => {
      this.handle(req, res).catch((err: unknown) => {
        this.logger.error({ err }, 'No se han podido servir las métricas');
        if (!res.headersSent) res.writeHead(500);
        res.end();
      });
    });
    await new Promise<void>((resolve, reject) =>
      this.server.once('error', reject).listen(this.config.metricsPort, resolve),
    );
    this.logger.log(`Métricas en el puerto interno ${this.port}`);
  }

  async onApplicationShutdown() {
    this.server.closeAllConnections();
    await new Promise((resolve) => this.server.close(resolve));
  }

  private async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const end = (status: number, body = '', headers: Record<string, string> = {}) =>
      void res.writeHead(status, headers).end(body);
    if (isFromLab(req.socket, this.config.labPool)) return end(403);
    if (req.method !== 'GET') return end(405);
    if (req.url === '/health/live') return end(200, 'ok');
    if (req.url === '/health/ready') return end((await this.health.check()).ready ? 200 : 503);
    if (req.url !== '/metrics') return end(404);
    const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    if (!token || !safeEqual(token, this.config.metricsToken)) return end(401, '', { 'WWW-Authenticate': 'Bearer' });
    const body = await this.metrics.registry.metrics();
    end(200, body, { 'Content-Type': this.metrics.registry.contentType });
  }
}
