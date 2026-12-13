import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { CurrentUser, RequirePermission } from '../common/decorators.js';
import { type Principal, requestMeta } from '../common/request.js';
import { ProgressService, type ResetScope } from './progress.service.js';

export class ResetProgressDto {
  @ApiProperty({ enum: ['lab', 'subject', 'all'] })
  @IsIn(['lab', 'subject', 'all'], { message: 'Ámbito de reinicio no válido: usa "lab", "subject" o "all".' })
  scope: ResetScope;

  @ApiPropertyOptional({ description: 'Laboratorio o asignatura; no se usa con "all"' })
  @IsOptional()
  @IsString({ message: 'id no es válido.' })
  @MaxLength(64, { message: 'id no es válido.' })
  id?: string;
}

@ApiTags('progreso')
@RequirePermission('learn')
@Controller('progress')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Get()
  @ApiOperation({ summary: 'Resumen completo del progreso propio' })
  overview(@CurrentUser() user: Principal) {
    return this.progress.overview(user);
  }

  @Post('reset')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reinicia el progreso propio de un laboratorio, de una asignatura o todo' })
  reset(@CurrentUser() user: Principal, @Body() body: ResetProgressDto, @Req() req: Request) {
    return this.progress.reset(user, body.scope, body.id, requestMeta(req));
  }
}
