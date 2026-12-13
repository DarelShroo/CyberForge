import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser, Public } from '../common/decorators.js';
import { notFound } from '../common/errors.js';
import { type AppRequest, type Principal, requestMeta } from '../common/request.js';
import { AuthThrottlerGuard } from '../common/throttling/throttler.guards.js';
import { AuthService, publicProfile } from './auth.service.js';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  SetEmailDto,
  UpdateProfileDto,
  VerifyEmailDto,
} from './dto.js';
import { SessionService } from './session.service.js';

@ApiTags('cuenta')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
  ) {}

  /** Cookie nueva y datos para el navegador (incluido el token CSRF de ESA sesión). */
  private async open(res: Response, token: string) {
    this.sessions.setCookie(res, token);
    const session = await this.sessions.resolve(token);
    return { profile: publicProfile(session!.principal), csrfToken: this.sessions.csrfToken(session!.tokenHash) };
  }

  @Public()
  @Get('status')
  @ApiOperation({ summary: 'Sesión actual, token CSRF y opciones de acceso' })
  async status(@Req() req: AppRequest) {
    return {
      ...(await this.auth.installation()),
      authenticated: Boolean(req.principal),
      profile: req.principal ? publicProfile(req.principal) : null,
      csrfToken: req.sessionTokenHash ? this.sessions.csrfToken(req.sessionTokenHash) : null,
    };
  }

  @Public()
  @UseGuards(AuthThrottlerGuard)
  @Post('register')
  @ApiOperation({ summary: 'Crea una cuenta de alumno e inicia sesión' })
  async register(@Body() body: RegisterDto, @Req() req: AppRequest, @Res({ passthrough: true }) res: Response) {
    const { token, adoptedLegacy } = await this.auth.register(body, requestMeta(req));
    return { ...(await this.open(res, token)), adoptedLegacy };
  }

  @Public()
  @UseGuards(AuthThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Inicia sesión' })
  async login(@Body() body: LoginDto, @Req() req: AppRequest, @Res({ passthrough: true }) res: Response) {
    return this.open(res, await this.auth.login(body, requestMeta(req), this.sessions.readToken(req)));
  }

  @Public()
  @Post('logout')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cierra la sesión actual' })
  async logout(@Req() req: AppRequest, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(this.sessions.readToken(req), req.principal, requestMeta(req));
    this.sessions.clearCookie(res);
    return { ok: true };
  }

  @Get('me')
  @ApiOperation({ summary: 'Cuenta propia' })
  me(@CurrentUser() user: Principal) {
    return this.auth.account(user);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Cambia el nombre visible' })
  async updateProfile(@CurrentUser() user: Principal, @Body() body: UpdateProfileDto) {
    return { profile: await this.auth.updateProfile(user, body.name) };
  }

  @UseGuards(AuthThrottlerGuard)
  @Post('password')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cambia la contraseña y cierra las demás sesiones' })
  async changePassword(
    @CurrentUser() user: Principal,
    @Body() body: ChangePasswordDto,
    @Req() req: AppRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    return { ok: true, ...(await this.open(res, await this.auth.changePassword(user, body, requestMeta(req)))) };
  }

  @Public()
  @UseGuards(AuthThrottlerGuard)
  @Post('password/forgot')
  @HttpCode(202)
  @ApiOperation({ summary: 'Pide un enlace para restablecer la contraseña. Responde igual exista o no la cuenta' })
  async forgot(@Body() body: ForgotPasswordDto, @Req() req: AppRequest) {
    await this.auth.forgotPassword(body.identifier, requestMeta(req));
    return { ok: true };
  }

  @Public()
  @UseGuards(AuthThrottlerGuard)
  @Post('password/reset')
  @HttpCode(200)
  @ApiOperation({ summary: 'Elige una contraseña nueva con un enlace de un solo uso' })
  async reset(@Body() body: ResetPasswordDto, @Req() req: AppRequest) {
    await this.auth.resetPassword(body, requestMeta(req));
    return { ok: true };
  }

  @UseGuards(AuthThrottlerGuard)
  @Put('email')
  @ApiOperation({ summary: 'Pide cambiar el correo (se guarda al verificarlo) o lo quita' })
  setEmail(@CurrentUser() user: Principal, @Body() body: SetEmailDto, @Req() req: AppRequest) {
    return this.auth.setEmail(user, body, requestMeta(req));
  }

  @Public()
  @UseGuards(AuthThrottlerGuard)
  @Post('email/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Confirma un correo con un enlace de un solo uso' })
  async verifyEmail(@Body() body: VerifyEmailDto, @Req() req: AppRequest) {
    await this.auth.verifyEmail(body.token, requestMeta(req));
    return { ok: true };
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Sesiones abiertas de la cuenta propia' })
  listSessions(@CurrentUser() user: Principal) {
    return this.auth.listSessions(user);
  }

  @Delete('sessions/:sessionId')
  @ApiOperation({ summary: 'Cierra una sesión propia' })
  async revokeSession(
    @CurrentUser() user: Principal,
    @Param('sessionId', new ParseUUIDPipe({ exceptionFactory: () => notFound('Esa sesión ya no existe.') }))
    sessionId: string,
    @Req() req: AppRequest,
  ) {
    await this.auth.revokeSession(user, sessionId, requestMeta(req));
    return { ok: true };
  }

  @Delete('sessions')
  @ApiOperation({ summary: 'Cierra las demás sesiones; la actual sigue abierta' })
  async revokeOthers(@CurrentUser() user: Principal, @Req() req: AppRequest) {
    return { ok: true, count: await this.auth.revokeSessions(user, { keepCurrent: true }, requestMeta(req)) };
  }

  @Post('logout-all')
  @HttpCode(200)
  @ApiOperation({ summary: 'Cierra todas las sesiones, incluida la actual' })
  async logoutAll(@CurrentUser() user: Principal, @Req() req: AppRequest, @Res({ passthrough: true }) res: Response) {
    const count = await this.auth.revokeSessions(user, { keepCurrent: false }, requestMeta(req));
    this.sessions.clearCookie(res);
    return { ok: true, count };
  }
}
