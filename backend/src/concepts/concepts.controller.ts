import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import { CurrentUser, RequirePermission } from '../common/decorators.js';
import type { Principal } from '../common/request.js';
import { ConceptsService } from './concepts.service.js';

export class FavoriteDto {
  @ApiProperty()
  @IsBoolean({ message: 'Indica "favorite": true o false.' })
  favorite: boolean;
}

@ApiTags('conceptos')
@RequirePermission('learn')
@Controller('concepts')
export class ConceptsController {
  constructor(private readonly concepts: ConceptsService) {}

  @Get()
  @ApiOperation({ summary: 'Biblioteca de conceptos completa y favoritos propios' })
  library(@CurrentUser() user: Principal) {
    return this.concepts.library(user.userId);
  }

  @Get(':conceptId')
  @ApiOperation({ summary: 'Ficha de un concepto' })
  detail(@CurrentUser() user: Principal, @Param('conceptId') conceptId: string) {
    return this.concepts.detail(user.userId, conceptId);
  }

  @Put(':conceptId/favorite')
  @ApiOperation({ summary: 'Marca o desmarca un concepto como favorito' })
  favorite(@CurrentUser() user: Principal, @Param('conceptId') conceptId: string, @Body() body: FavoriteDto) {
    return this.concepts.setFavorite(user.userId, conceptId, body.favorite);
  }
}
