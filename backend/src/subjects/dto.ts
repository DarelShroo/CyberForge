import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';

export class AnswerExerciseDto {
  @ApiProperty({ description: 'Índice, lista de índices, texto u objeto por subpregunta, según el tipo de ejercicio.' })
  // Cualquier forma es aceptable: la corrección trata como fallo lo que no encaje.
  @Allow()
  answer: unknown;
}
