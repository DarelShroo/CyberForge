import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { PASSWORD_MAX, PASSWORD_MIN } from './password.service.js';

export const DISPLAY_NAME_MAX = 60;
export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;
export const USERNAME_MESSAGE =
  'El usuario debe tener entre 3 y 32 caracteres: letras minúsculas, números, punto, guion o guion bajo.';

const trimmed = () => Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));
export const lowercase = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));
/** Nombre visible: sin espacios repetidos ni caracteres de control o de dirección del texto. */
export const cleanName = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string'
      ? value
          .replace(/[\p{Cc}\p{Cf}]/gu, '')
          .trim()
          .replace(/\s+/g, ' ')
      : value,
  );

/** PostgreSQL no admite el carácter nulo en un texto: se rechaza aquí y no como un error interno. */
export const NoNull = (message: string) => Matches(/^[^\0]*$/, { message });

const PASSWORD_MESSAGE = `La contraseña debe tener entre ${PASSWORD_MIN} y ${PASSWORD_MAX} caracteres.`;
/** Contraseña existente: solo se limita su tamaño (las reglas son para las nuevas). */
const CurrentPassword = () => (target: object, key: string) => {
  IsString({ message: 'Escribe tu contraseña.' })(target, key);
  IsNotEmpty({ message: 'Escribe tu contraseña.' })(target, key);
  MaxLength(1000, { message: 'La contraseña es demasiado larga.' })(target, key);
};
const NewPassword = () => (target: object, key: string) => {
  IsString({ message: PASSWORD_MESSAGE })(target, key);
  MinLength(PASSWORD_MIN, { message: PASSWORD_MESSAGE })(target, key);
  MaxLength(PASSWORD_MAX, { message: PASSWORD_MESSAGE })(target, key);
};
const Token = () => Matches(/^[a-f0-9]{64}$/, { message: 'El enlace no es válido.' });

export class RegisterDto {
  @ApiProperty({ pattern: USERNAME_RE.source })
  @lowercase()
  @Matches(USERNAME_RE, { message: USERNAME_MESSAGE })
  username: string;

  @ApiProperty({ minLength: PASSWORD_MIN, maxLength: PASSWORD_MAX })
  @NewPassword()
  password: string;

  @ApiPropertyOptional({ maxLength: DISPLAY_NAME_MAX })
  @IsOptional()
  @cleanName()
  @IsString({ message: 'El nombre no es válido.' })
  @MaxLength(DISPLAY_NAME_MAX, { message: `El nombre no puede superar ${DISPLAY_NAME_MAX} caracteres.` })
  name?: string;

  @ApiPropertyOptional({ description: 'Código para recuperar el progreso anterior a las cuentas' })
  @IsOptional()
  @trimmed()
  @IsString({ message: 'El código de recuperación no es válido.' })
  @MaxLength(40, { message: 'El código de recuperación no es válido.' })
  claimCode?: string;
}

export class LoginDto {
  @ApiProperty({ description: 'Usuario o correo verificado' })
  @lowercase()
  @IsString({ message: 'Escribe tu usuario.' })
  @IsNotEmpty({ message: 'Escribe tu usuario.' })
  @MaxLength(254, { message: 'El usuario es demasiado largo.' })
  @NoNull('El usuario no es válido.')
  username: string;

  @ApiProperty()
  @CurrentPassword()
  password: string;
}

export class ChangePasswordDto {
  @ApiProperty()
  @CurrentPassword()
  current: string;

  @ApiProperty({ minLength: PASSWORD_MIN, maxLength: PASSWORD_MAX })
  @NewPassword()
  password: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ description: 'Usuario o correo verificado' })
  @lowercase()
  @IsString({ message: 'Escribe tu usuario o tu correo.' })
  @IsNotEmpty({ message: 'Escribe tu usuario o tu correo.' })
  @MaxLength(254, { message: 'Escribe tu usuario o tu correo.' })
  @NoNull('El usuario no es válido.')
  identifier: string;
}

export class ResetPasswordDto {
  @ApiProperty()
  @Token()
  token: string;

  @ApiProperty({ minLength: PASSWORD_MIN, maxLength: PASSWORD_MAX })
  @NewPassword()
  password: string;
}

export class SetEmailDto {
  @ApiProperty({ nullable: true, type: String, description: 'Correo nuevo, o null para quitarlo' })
  @lowercase()
  @ValidateIf((o: SetEmailDto) => o.email !== null)
  @IsEmail({}, { message: 'El correo no es válido.' })
  @MaxLength(254, { message: 'El correo no es válido.' })
  email: string | null;

  @ApiProperty({ description: 'Contraseña actual' })
  @CurrentPassword()
  password: string;
}

export class VerifyEmailDto {
  @ApiProperty()
  @Token()
  token: string;
}

export class UpdateProfileDto {
  @ApiProperty({ maxLength: DISPLAY_NAME_MAX })
  @cleanName()
  @IsString({ message: 'El nombre no es válido.' })
  @IsNotEmpty({ message: 'Escribe un nombre.' })
  @MaxLength(DISPLAY_NAME_MAX, { message: `El nombre no puede superar ${DISPLAY_NAME_MAX} caracteres.` })
  name: string;
}
