import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../common/decorators.js';
import { PageQuery } from '../common/pagination.js';
import { uuidParam } from '../common/uuid.pipe.js';
import { TeachingService } from './teaching.service.js';

/** Profesorado: consulta (solo lectura) del progreso del alumnado. */
@ApiTags('profesorado')
@RequirePermission('students:read')
@Controller('teaching/students')
export class TeachingController {
  constructor(private readonly teaching: TeachingService) {}

  @Get()
  @ApiOperation({ summary: 'Alumnado, con su última actividad' })
  students(@Query() query: PageQuery) {
    return this.teaching.students(query);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: 'Progreso completo de un alumno' })
  progress(@Param('id', uuidParam('Alumno no encontrado.')) id: string) {
    return this.teaching.progress(id);
  }
}
