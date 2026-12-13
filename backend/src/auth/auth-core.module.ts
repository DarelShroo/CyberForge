import { Global, Module } from '@nestjs/common';
import { LoginGuardService } from './login-guard.service.js';
import { OneTimeTokenService } from './one-time-token.service.js';
import { PasswordService } from './password.service.js';
import { SessionService } from './session.service.js';

/** Piezas de autenticación sin rutas: las usan los guards globales, la administración, el worker y la CLI. */
@Global()
@Module({
  providers: [PasswordService, SessionService, LoginGuardService, OneTimeTokenService],
  exports: [PasswordService, SessionService, LoginGuardService, OneTimeTokenService],
})
export class AuthCoreModule {}
