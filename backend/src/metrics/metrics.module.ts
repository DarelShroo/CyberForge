import { Global, Module } from '@nestjs/common';
import { HealthService } from '../health/health.service.js';
import { MetricsServer } from './metrics.server.js';
import { MetricsService } from './metrics.service.js';

@Global()
@Module({ providers: [MetricsService, MetricsServer, HealthService], exports: [MetricsService, HealthService] })
export class MetricsModule {}
