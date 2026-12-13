import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsISO8601, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';
import { cleanName, DISPLAY_NAME_MAX, lowercase, NoNull, USERNAME_MESSAGE, USERNAME_RE } from '../auth/dto.js';
import { PageQuery } from '../common/pagination.js';
import { Role, UserStatus } from '../generated/prisma/client.js';
import { ALL_QUEUES, type QueueName } from '../queues/queues.js';

const ROLES = Object.values(Role);
const STATUSES = Object.values(UserStatus);
const roleMessage = { message: `role debe ser uno de: ${ROLES.join(', ')}.` };
const statusMessage = { message: `status debe ser uno de: ${STATUSES.join(', ')}.` };

export class ListUsersQuery extends PageQuery {
  @ApiPropertyOptional({ description: 'Busca en usuario, nombre y correo' })
  @IsOptional()
  @IsString({ message: 'search no es válido.' })
  @MaxLength(60, { message: 'search no es válido.' })
  @NoNull('search no es válido.')
  search?: string;

  @ApiPropertyOptional({ enum: ROLES })
  @IsOptional()
  @IsIn(ROLES, roleMessage)
  role?: Role;

  @ApiPropertyOptional({ enum: STATUSES })
  @IsOptional()
  @IsIn(STATUSES, statusMessage)
  status?: UserStatus;

  @ApiPropertyOptional({ description: 'true: cuentas dadas de baja' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean({ message: 'deleted debe ser true o false.' })
  deleted?: boolean;
}

export class CreateUserDto {
  @ApiProperty({ pattern: USERNAME_RE.source })
  @lowercase()
  @Matches(USERNAME_RE, { message: USERNAME_MESSAGE })
  username: string;

  @ApiPropertyOptional({ maxLength: DISPLAY_NAME_MAX })
  @IsOptional()
  @cleanName()
  @IsString({ message: 'El nombre no es válido.' })
  @MaxLength(DISPLAY_NAME_MAX, { message: `El nombre no puede superar ${DISPLAY_NAME_MAX} caracteres.` })
  name?: string;

  @ApiProperty({ enum: ROLES })
  @IsIn(ROLES, roleMessage)
  role: Role;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ enum: ROLES })
  @IsOptional()
  @IsIn(ROLES, roleMessage)
  role?: Role;

  @ApiPropertyOptional({ enum: STATUSES })
  @IsOptional()
  @IsIn(STATUSES, statusMessage)
  status?: UserStatus;
}

export class AuditQuery extends PageQuery {
  @ApiPropertyOptional({ description: 'Prefijo de la acción: auth, user.role_change…' })
  @IsOptional()
  @Matches(/^[a-z_.]{1,60}$/, { message: 'action no es válida.' })
  action?: string;

  @ApiPropertyOptional({ enum: ['success', 'failure', 'denied'] })
  @IsOptional()
  @IsIn(['success', 'failure', 'denied'], { message: 'outcome no es válido.' })
  outcome?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID(undefined, { message: 'actorId no es válido.' })
  actorId?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsISO8601({ strict: true }, { message: 'from no es una fecha válida.' })
  from?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsISO8601({ strict: true }, { message: 'to no es una fecha válida.' })
  to?: string;
}

export class QueueParam {
  @ApiProperty({ enum: ALL_QUEUES })
  @IsIn(ALL_QUEUES, { message: 'Esa cola no existe.' })
  queue: QueueName;
}
export class JobParam extends QueueParam {
  @ApiProperty()
  @IsString()
  @MaxLength(200, { message: 'jobId no es válido.' })
  jobId: string;
}

export class ContentSyncDto {
  @ApiPropertyOptional({ description: 'Vuelve a publicar aunque el contenido no haya cambiado' })
  @IsOptional()
  @IsBoolean({ message: 'force debe ser true o false.' })
  force?: boolean;
}
