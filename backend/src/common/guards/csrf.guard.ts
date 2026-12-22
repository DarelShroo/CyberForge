import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuditService } from '../../audit/audit.service.js';
import { SessionService } from '../../auth/session.service.js';
import { AppConfig } from '../../config/app-config.js';
import { AppError } from '../errors.js';
import { type AppRequest, requestMeta } from '../request.js';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
export const CSRF_HEADER = 'x-csrf-token';

/**
 * Dos barreras para toda petición que modifica algo:
 *   1. Origen: un navegador siempre envía Origin (o Sec-Fetch-Site); si no es
 *      el nuestro, se rechaza. Cubre también el acceso y el registro, que
 *      todavía no tienen sesión.
 *   2. Token: con sesión, hay que devolver el token CSRF que la API entrega en
 *      /auth/status. SameSite no basta: dos subdominios del mismo dominio
 *      registrable son «same-site».
 */
@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private readonly sessions: SessionService,
    private readonly config: AppConfig,
    private readonly audit: AuditService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AppRequest>();
    if (SAFE.has(req.method)) return true;
    const reason = this.reject(req);
    if (!reason) return true;
    await this.audit.recordDenied({
      action: 'auth.csrf',
      reason,
      outcome: 'denied',
      actorId: req.principal?.userId,
      meta: requestMeta(req),
      metadata: { reason, method: req.method, path: req.path.slice(0, 200) },
    });
    throw new AppError(
      403,
      'CSRF',
      'La petición no ha superado la comprobación de seguridad. Recarga la página e inténtalo de nuevo.',
    );
  }

  private reject(req: AppRequest): 'origin' | 'token' | null {
    const origin = req.get('origin');
    if (origin !== undefined) {
      if (!this.config.allowedOrigins.has(origin)) return 'origin';
    } else {
      const site = req.get('sec-fetch-site');
      if (site !== undefined && site !== 'same-origin' && site !== 'none') return 'origin';
    }
    if (req.sessionTokenHash && !this.sessions.checkCsrf(req.sessionTokenHash, req.get(CSRF_HEADER))) return 'token';
    return null;
  }
}
