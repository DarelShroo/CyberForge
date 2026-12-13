import { ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { ThrottlerGuard, type ThrottlerLimitDetail } from '@nestjs/throttler';
import { AuditService } from '../../audit/audit.service.js';
import { tooMany } from '../errors.js';
import { type AppRequest, requestMeta } from '../request.js';

/**
 * Base de los límites: cada guard aplica UNO de los límites declarados en
 * ThrottlerModule y cuenta por cliente, no por ruta (repartir el abuso entre
 * rutas no lo multiplica).
 */
abstract class NamedThrottlerGuard extends ThrottlerGuard {
  protected abstract readonly limitName: string;
  @Inject(AuditService) private readonly audit: AuditService;
  protected message = 'Demasiadas peticiones. Espera un momento.';

  override async onModuleInit() {
    await super.onModuleInit();
    this.throttlers = this.throttlers.filter((t) => t.name === this.limitName);
    if (this.throttlers.length !== 1) throw new Error(`Límite de peticiones sin configurar: ${this.limitName}`);
  }

  protected override generateKey(_context: ExecutionContext, tracker: string, name: string): string {
    return `${name}:${tracker}`;
  }

  protected override async throwThrottlingException(
    context: ExecutionContext,
    { totalHits, limit }: ThrottlerLimitDetail,
  ): Promise<void> {
    // Solo el primer rechazo de cada ventana: anotar cada uno serviría para llenar la auditoría.
    if (totalHits === limit + 1) {
      const req = context.switchToHttp().getRequest<AppRequest>();
      await this.audit.record({
        action: 'access.throttled',
        outcome: 'denied',
        actorId: req.principal?.userId,
        meta: requestMeta(req),
        metadata: { limit: this.limitName, method: req.method, path: req.path.slice(0, 200) },
      });
    }
    throw tooMany(this.message);
  }
}

/** Freno general por IP, antes de tocar la base de datos. Holgado: un aula entera puede salir por una sola IP. */
@Injectable()
export class IpThrottlerGuard extends NamedThrottlerGuard {
  protected readonly limitName = 'ip';
}

/** Límite por usuario (o por IP si no hay sesión). */
@Injectable()
export class UserThrottlerGuard extends NamedThrottlerGuard {
  protected readonly limitName = 'user';

  protected override async getTracker(req: Record<string, unknown>): Promise<string> {
    const { principal } = req as unknown as AppRequest;
    return principal ? `user:${principal.userId}` : super.getTracker(req);
  }
}

/** Acceso, registro y recuperación: por IP. */
@Injectable()
export class AuthThrottlerGuard extends NamedThrottlerGuard {
  protected readonly limitName = 'auth';
  protected override message = 'Demasiados intentos de acceso. Espera unos minutos.';
}

/** Crear máquinas de laboratorio es caro: por usuario. */
@Injectable()
export class LabStartThrottlerGuard extends NamedThrottlerGuard {
  protected readonly limitName = 'lab-start';
  protected override message = 'Has iniciado demasiados laboratorios seguidos. Espera unos minutos.';

  protected override async getTracker(req: Record<string, unknown>): Promise<string> {
    const { principal } = req as unknown as AppRequest;
    return principal ? `user:${principal.userId}` : super.getTracker(req);
  }
}
