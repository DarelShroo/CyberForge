import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, RequirePermission } from '../common/decorators.js';
import type { Principal } from '../common/request.js';
import { SubmitAttemptDto } from './dto.js';
import { EvaluationsService, type ScopeParams } from './evaluations.service.js';

const TOPIC = ':subjectId/topics/:topicId/assessment';
const UNIT = ':subjectId/units/:unitId/exam';
const SUBJECT = ':subjectId/exam';
/** Las tres evaluaciones tienen las mismas operaciones; solo cambia el ámbito de la ruta. */
const ROUTES = [TOPIC, UNIT, SUBJECT];

@ApiTags('evaluaciones')
@RequirePermission('learn')
@Controller('subjects')
export class EvaluationsController {
  constructor(private readonly evaluations: EvaluationsService) {}

  @Get(ROUTES)
  @ApiOperation({ summary: 'Estado de la evaluación: intentos, mejor nota e intento en curso' })
  status(@CurrentUser() user: Principal, @Param() params: ScopeParams) {
    return this.evaluations.status(user.userId, params);
  }

  @Post(ROUTES.map((r) => `${r}/attempt`))
  @HttpCode(200)
  @ApiOperation({ summary: 'Empieza un intento, o reanuda el que esté en curso' })
  start(@CurrentUser() user: Principal, @Param() params: ScopeParams) {
    return this.evaluations.start(user.userId, params);
  }

  @Post(ROUTES)
  @HttpCode(200)
  @ApiOperation({ summary: 'Entrega el intento en curso' })
  submit(@CurrentUser() user: Principal, @Param() params: ScopeParams, @Body() body: SubmitAttemptDto) {
    return this.evaluations.submit(user.userId, params, body.attemptId, body.answers);
  }
}
