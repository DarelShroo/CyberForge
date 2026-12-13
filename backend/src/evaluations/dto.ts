import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsUUID } from 'class-validator';

export class SubmitAttemptDto {
  /** Sin él, como con uno caducado, la respuesta es 409: hay que recargar la evaluación. */
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID(undefined, { message: 'attemptId no es válido.' })
  attemptId?: string;

  @ApiProperty({ type: 'object', additionalProperties: true, description: 'Respuesta por identificador de pregunta' })
  @IsObject({ message: 'answers debe ser un objeto con las respuestas.' })
  answers: Record<string, unknown>;
}
