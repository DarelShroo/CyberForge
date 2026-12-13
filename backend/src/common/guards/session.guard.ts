import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SessionService } from '../../auth/session.service.js';
import { IS_PUBLIC } from '../decorators.js';
import { unauthorized } from '../errors.js';
import type { AppRequest } from '../request.js';

/** Exige sesión en toda la API salvo en las rutas marcadas con @Public(). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AppRequest>();
    const token = this.sessions.readToken(req);
    const session = token ? await this.sessions.resolve(token) : null;
    if (session) {
      req.principal = session.principal;
      req.sessionTokenHash = session.tokenHash;
      return true;
    }
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])) return true;
    throw unauthorized();
  }
}
