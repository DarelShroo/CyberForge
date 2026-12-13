import { Controller, Get, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../common/decorators.js';
import { HealthService } from './health.service.js';

@ApiTags('estado')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  /** El proceso responde. No mira dependencias: reiniciarlo no arreglaría una base de datos caída. */
  @Get(['', 'live'])
  @ApiOperation({ summary: 'El proceso está vivo' })
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Puede atender peticiones (PostgreSQL responde)' })
  async ready(@Res({ passthrough: true }) res: Response) {
    const { ready, degraded, checks } = await this.health.check();
    res.status(ready ? 200 : 503);
    return { status: !ready ? 'unavailable' : degraded ? 'degraded' : 'ok', checks };
  }
}
