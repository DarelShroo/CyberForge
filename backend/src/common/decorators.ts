import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Permission } from './permissions.js';
import type { AppRequest, Principal } from './request.js';

export const IS_PUBLIC = 'cf:public';
export const REQUIRED_PERMISSION = 'cf:permission';

/** Ruta accesible sin sesión. Todo lo demás la exige por defecto. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Permiso necesario (además de tener sesión). */
export const RequirePermission = (permission: Permission) => SetMetadata(REQUIRED_PERMISSION, permission);

/** Usuario de la sesión. Única fuente de identidad de los controladores. */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): Principal => {
  const { principal } = ctx.switchToHttp().getRequest<AppRequest>();
  if (!principal) throw new Error('CurrentUser en una ruta sin sesión');
  return principal;
});
