import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser, RequirePermission } from '../common/decorators.js';
import { notFound } from '../common/errors.js';
import { PageQuery } from '../common/pagination.js';
import { type Principal, requestMeta } from '../common/request.js';
import { type Actor, UsersService } from '../users/users.service.js';
import {
  AuditQuery,
  ContentSyncDto,
  CreateUserDto,
  JobParam,
  ListUsersQuery,
  QueueParam,
  UpdateUserDto,
} from './dto.js';
import { RankingService } from './ranking.service.js';
import { SystemService } from './system.service.js';

const uuid = () => new ParseUUIDPipe({ exceptionFactory: () => notFound('Usuario no encontrado.') });
const actor = (user: Principal, req: Request): Actor => ({ userId: user.userId, meta: requestMeta(req) });

/** Cada ruta declara su propio permiso: ninguna hereda acceso por estar bajo /admin. */
@ApiTags('administración')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly users: UsersService,
    private readonly system: SystemService,
    private readonly rankingService: RankingService,
  ) {}

  @Get('users')
  @RequirePermission('users:read')
  @ApiOperation({ summary: 'Lista paginada de cuentas' })
  list(@Query() query: ListUsersQuery) {
    return this.users.list(query);
  }

  @Get('ranking')
  @RequirePermission('users:read')
  @ApiOperation({ summary: 'Todas las cuentas ordenadas por su progreso' })
  ranking() {
    return this.rankingService.ranking();
  }

  @Get('users/:id')
  @RequirePermission('users:read')
  @ApiOperation({ summary: 'Una cuenta' })
  get(@Param('id', uuid()) id: string) {
    return this.users.get(id);
  }

  @Post('users')
  @RequirePermission('users:write')
  @ApiOperation({ summary: 'Crea una cuenta y devuelve el enlace para elegir su contraseña' })
  create(@CurrentUser() user: Principal, @Body() body: CreateUserDto, @Req() req: Request) {
    return this.users.create(actor(user, req), { username: body.username, name: body.name, role: body.role });
  }

  @Patch('users/:id')
  @RequirePermission('users:write')
  @ApiOperation({ summary: 'Cambia el rol o el estado de una cuenta (nunca la propia)' })
  update(
    @CurrentUser() user: Principal,
    @Param('id', uuid()) id: string,
    @Body() body: UpdateUserDto,
    @Req() req: Request,
  ) {
    return this.users.update(actor(user, req), id, { role: body.role, status: body.status });
  }

  @Delete('users/:id')
  @HttpCode(204)
  @RequirePermission('users:write')
  @ApiOperation({ summary: 'Da de baja una cuenta (se puede restaurar durante el plazo de gracia)' })
  remove(@CurrentUser() user: Principal, @Param('id', uuid()) id: string, @Req() req: Request) {
    return this.users.remove(actor(user, req), id);
  }

  @Post('users/:id/restore')
  @HttpCode(200)
  @RequirePermission('users:write')
  @ApiOperation({ summary: 'Restaura una cuenta dada de baja' })
  restore(@CurrentUser() user: Principal, @Param('id', uuid()) id: string, @Req() req: Request) {
    return this.users.restore(actor(user, req), id);
  }

  @Delete('users/:id/sessions')
  @RequirePermission('users:write')
  @ApiOperation({ summary: 'Cierra todas las sesiones de una cuenta' })
  async revokeSessions(@CurrentUser() user: Principal, @Param('id', uuid()) id: string, @Req() req: Request) {
    return { count: await this.users.revokeSessions(actor(user, req), id) };
  }

  @Post('users/:id/reset-link')
  @HttpCode(200)
  @RequirePermission('users:write')
  @ApiOperation({ summary: 'Enlace de un solo uso para que la persona elija contraseña' })
  resetLink(@CurrentUser() user: Principal, @Param('id', uuid()) id: string, @Req() req: Request) {
    return this.users.resetLink(actor(user, req), id);
  }

  @Get('audit')
  @RequirePermission('audit:read')
  @ApiOperation({ summary: 'Registro de seguridad, lo más reciente primero' })
  audit(@Query() query: AuditQuery) {
    return this.system.auditEvents(query);
  }

  @Get('content/revisions')
  @RequirePermission('system:manage')
  @ApiOperation({ summary: 'Publicaciones del contenido' })
  revisions(@Query() query: PageQuery) {
    return this.system.revisions(query);
  }

  @Post('content/sync')
  @HttpCode(202)
  @RequirePermission('system:manage')
  @ApiOperation({ summary: 'Encola la publicación del contenido' })
  sync(@CurrentUser() user: Principal, @Body() body: ContentSyncDto, @Req() req: Request) {
    return this.system.requestSync(actor(user, req), body.force ?? false);
  }

  @Get('queues')
  @RequirePermission('system:manage')
  @ApiOperation({ summary: 'Estado de las colas' })
  queues() {
    return this.system.queues();
  }

  @Get('queues/:queue/failed')
  @RequirePermission('system:manage')
  @ApiOperation({ summary: 'Trabajos fallidos que siguen en la cola' })
  failed(@Param() { queue }: QueueParam) {
    return this.system.failedJobs(queue);
  }

  @Post('queues/:queue/failed/:jobId/retry')
  @HttpCode(200)
  @RequirePermission('system:manage')
  @ApiOperation({ summary: 'Reintenta un trabajo fallido' })
  async retry(@CurrentUser() user: Principal, @Param() { queue, jobId }: JobParam, @Req() req: Request) {
    await this.system.retry(actor(user, req), queue, jobId);
    return { ok: true };
  }

  @Get('job-failures')
  @RequirePermission('system:manage')
  @ApiOperation({ summary: 'Historial de trabajos que agotaron sus reintentos' })
  jobFailures(@Query() query: PageQuery) {
    return this.system.jobFailures(query);
  }
}
