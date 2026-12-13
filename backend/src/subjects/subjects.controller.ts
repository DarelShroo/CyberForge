import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, RequirePermission } from '../common/decorators.js';
import type { Principal } from '../common/request.js';
import { AnswerExerciseDto } from './dto.js';
import { SubjectsService } from './subjects.service.js';

@ApiTags('asignaturas')
@RequirePermission('learn')
@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjects: SubjectsService) {}

  @Get()
  @ApiOperation({ summary: 'Asignaturas con el progreso propio' })
  list(@CurrentUser() user: Principal) {
    return this.subjects.list(user.userId);
  }

  @Get(':subjectId')
  @ApiOperation({ summary: 'Asignatura, con sus unidades y temas' })
  detail(@CurrentUser() user: Principal, @Param('subjectId') subjectId: string) {
    return this.subjects.detail(user.userId, subjectId);
  }

  @Get(':subjectId/coverage')
  @ApiOperation({ summary: 'Resultados de aprendizaje y criterios: contenido que los trabaja y progreso propio' })
  coverage(@CurrentUser() user: Principal, @Param('subjectId') subjectId: string) {
    return this.subjects.coverage(user.userId, subjectId);
  }

  @Get(':subjectId/topics/:topicId')
  @ApiOperation({ summary: 'Lección completa' })
  topic(@CurrentUser() user: Principal, @Param('subjectId') subjectId: string, @Param('topicId') topicId: string) {
    return this.subjects.topic(user.userId, subjectId, topicId);
  }

  @Post(':subjectId/topics/:topicId/sections/:sectionId/read')
  @HttpCode(200)
  @ApiOperation({ summary: 'Marca una sección como leída' })
  read(
    @CurrentUser() user: Principal,
    @Param('subjectId') subjectId: string,
    @Param('topicId') topicId: string,
    @Param('sectionId') sectionId: string,
  ) {
    return this.subjects.markSectionRead(user.userId, subjectId, topicId, sectionId);
  }

  @Post(':subjectId/topics/:topicId/exercises/:exerciseId')
  @HttpCode(200)
  @ApiOperation({ summary: 'Corrige una respuesta' })
  answer(
    @CurrentUser() user: Principal,
    @Param('subjectId') subjectId: string,
    @Param('topicId') topicId: string,
    @Param('exerciseId') exerciseId: string,
    @Body() body: AnswerExerciseDto,
  ) {
    return this.subjects.answer(user.userId, subjectId, topicId, exerciseId, body.answer);
  }

  @Post(':subjectId/topics/:topicId/exercises/:exerciseId/solution')
  @HttpCode(200)
  @ApiOperation({ summary: 'Solución modelo (tras resolver o tras varios intentos)' })
  solution(
    @CurrentUser() user: Principal,
    @Param('subjectId') subjectId: string,
    @Param('topicId') topicId: string,
    @Param('exerciseId') exerciseId: string,
  ) {
    return this.subjects.solution(user.userId, subjectId, topicId, exerciseId);
  }
}
