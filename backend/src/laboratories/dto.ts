import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export const MAX_COMMAND_LENGTH = 1000;
export const MAX_TERMINAL_INPUT = 8 * 1024;

export class ExecDto {
  @ApiProperty({ maxLength: MAX_COMMAND_LENGTH })
  @IsString({ message: 'Escribe un comando.' })
  @Matches(/\S/, { message: 'Escribe un comando.' })
  @MaxLength(MAX_COMMAND_LENGTH, { message: `El comando supera ${MAX_COMMAND_LENGTH} caracteres.` })
  command: string;
}

export class TerminalSizeDto {
  @ApiPropertyOptional({ default: 100 })
  @IsOptional()
  @IsInt({ message: 'cols debe ser un entero.' })
  @Min(1)
  @Max(1000)
  cols = 100;

  @ApiPropertyOptional({ default: 30 })
  @IsOptional()
  @IsInt({ message: 'rows debe ser un entero.' })
  @Min(1)
  @Max(1000)
  rows = 30;
}

export class TerminalInputDto {
  @ApiProperty({ maxLength: MAX_TERMINAL_INPUT })
  @IsString({ message: 'No hay nada que enviar.' })
  @IsNotEmpty({ message: 'No hay nada que enviar.' })
  @MaxLength(MAX_TERMINAL_INPUT, {
    message: `Entrada demasiado larga (máximo ${MAX_TERMINAL_INPUT} caracteres por envío).`,
  })
  data: string;
}

export class TerminalOutputQuery {
  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Parámetro since no válido.' })
  @Min(0, { message: 'Parámetro since no válido.' })
  @Max(Number.MAX_SAFE_INTEGER, { message: 'Parámetro since no válido.' })
  since = 0;
}

export class TerminalParam {
  @ApiProperty()
  @Matches(/^[0-9a-f]{32}$/, { message: 'Identificador de terminal no válido.' })
  termId: string;
}
