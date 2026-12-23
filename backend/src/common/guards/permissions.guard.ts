import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuditService } from '../../audit/audit.service.js';
import { REQUIRED_PERMISSION } from '../decorators.js';
import { forbidden } from '../errors.js';
import { type Permission, roleHas } from '../permissions.js';
import { type AppRequest, requestMeta } from '../request.js';

/** Comprueba el permiso declarado con @RequirePermission contra el rol actual en la base de datos. */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly audit: AuditService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.getAllAndOverride<Permission | undefined>(REQUIRED_PERMISSION, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!permission) return true;
    const req = context.switchToHttp().getRequest<AppRequest>();
    if (req.principal && roleHas(req.principal.role, permission)) return true;
    await this.audit.recordDenied({
      action: 'access.denied',
      reason: permission,
      outcome: 'denied',
      actorId: req.principal?.userId,
      meta: requestMeta(req),
      metadata: { permission, method: req.method, path: req.path.slice(0, 200) },
    });
    throw forbidden();
  }
}
