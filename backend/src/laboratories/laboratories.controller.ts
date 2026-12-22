import { Body, Controller, Get, HttpCode, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser, RequirePermission } from '../common/decorators.js';
import { type Principal, requestMeta } from '../common/request.js';
import { LabStartThrottlerGuard } from '../common/throttling/throttler.guards.js';
import { EvidenceDto, ExecDto, TerminalInputDto, TerminalOutputQuery, TerminalParam, TerminalSizeDto } from './dto.js';
import { LaboratoriesService } from './laboratories.service.js';

@ApiTags('laboratorios')
@RequirePermission('learn')
@Controller()
export class LaboratoriesController {
  constructor(private readonly labs: LaboratoriesService) {}

  @Get('environment')
  @ApiOperation({ summary: 'Estado de la máquina propia' })
  environment(@CurrentUser() user: Principal) {
    return this.labs.status(user.userId);
  }

  @Get('labs')
  @ApiOperation({ summary: 'Laboratorios con el progreso propio' })
  list(@CurrentUser() user: Principal) {
    return this.labs.list(user.userId);
  }

  @Get('labs/:labId')
  @ApiOperation({ summary: 'Laboratorio: escenario, actividades y progreso' })
  detail(@CurrentUser() user: Principal, @Param('labId') labId: string) {
    return this.labs.detail(user.userId, labId);
  }

  @Post('labs/:labId/start')
  @HttpCode(200)
  @UseGuards(LabStartThrottlerGuard)
  @ApiOperation({ summary: 'Crea una máquina nueva con el laboratorio cargado' })
  start(@CurrentUser() user: Principal, @Param('labId') labId: string, @Req() req: Request) {
    return this.labs.prepare(user.userId, labId, false, requestMeta(req));
  }

  @Post('labs/:labId/reset')
  @HttpCode(200)
  @UseGuards(LabStartThrottlerGuard)
  @ApiOperation({ summary: 'Vuelve a empezar con una máquina nueva' })
  reset(@CurrentUser() user: Principal, @Param('labId') labId: string, @Req() req: Request) {
    return this.labs.prepare(user.userId, labId, true, requestMeta(req));
  }

  @Post('labs/:labId/exec')
  @HttpCode(200)
  @ApiOperation({ summary: 'Ejecuta una orden en la máquina propia' })
  exec(@CurrentUser() user: Principal, @Param('labId') labId: string, @Body() body: ExecDto) {
    return this.labs.exec(user.userId, labId, body.command);
  }

  @Post('labs/:labId/activities/:activityId/check')
  @HttpCode(200)
  @ApiOperation({ summary: 'Comprueba una actividad contra la máquina propia' })
  check(@CurrentUser() user: Principal, @Param('labId') labId: string, @Param('activityId') activityId: string) {
    return this.labs.check(user.userId, labId, activityId);
  }

  @Post('labs/:labId/activities/:activityId/evidence')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evalúa las evidencias de una actividad hecha en el equipo del alumno' })
  evidence(
    @CurrentUser() user: Principal,
    @Param('labId') labId: string,
    @Param('activityId') activityId: string,
    @Body() body: EvidenceDto,
  ) {
    return this.labs.submitEvidence(user.userId, labId, activityId, body);
  }

  @Post('labs/:labId/finish')
  @HttpCode(200)
  @ApiOperation({ summary: 'Evaluación final del laboratorio' })
  finish(@CurrentUser() user: Principal, @Param('labId') labId: string) {
    return this.labs.finish(user.userId, labId);
  }

  // Terminal interactiva (PTY), para editores y programas de pantalla completa.

  @Post('labs/:labId/terminal')
  @HttpCode(200)
  @ApiOperation({ summary: 'Abre una terminal en la máquina propia' })
  openTerminal(@CurrentUser() user: Principal, @Param('labId') labId: string, @Body() size: TerminalSizeDto) {
    return this.labs.openTerminal(user.userId, labId, size.cols, size.rows);
  }

  @Get('terminal/:termId/output')
  @ApiOperation({ summary: 'Salida de la terminal (sondeo largo)' })
  async terminalOutput(
    @CurrentUser() user: Principal,
    @Param() { termId }: TerminalParam,
    @Query() { since }: TerminalOutputQuery,
  ) {
    return (await this.labs.terminal(user.userId)).terminalOutput(termId, since);
  }

  @Post('terminal/:termId/input')
  @HttpCode(200)
  @ApiOperation({ summary: 'Envía pulsaciones a la terminal' })
  async terminalInput(
    @CurrentUser() user: Principal,
    @Param() { termId }: TerminalParam,
    @Body() { data }: TerminalInputDto,
  ) {
    return (await this.labs.terminal(user.userId)).terminalInput(termId, data);
  }

  @Post('terminal/:termId/resize')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cambia el tamaño de la terminal' })
  async resizeTerminal(
    @CurrentUser() user: Principal,
    @Param() { termId }: TerminalParam,
    @Body() { cols, rows }: TerminalSizeDto,
  ) {
    return (await this.labs.terminal(user.userId)).resizeTerminal(termId, cols, rows);
  }

  @Post('terminal/:termId/close')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cierra la terminal' })
  async closeTerminal(@CurrentUser() user: Principal, @Param() { termId }: TerminalParam) {
    return (await this.labs.terminal(user.userId)).closeTerminal(termId);
  }
}
