import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';
import { CsrfGuard } from './common/guards/csrf.guard.js';
import { PermissionsGuard } from './common/guards/permissions.guard.js';
import { SessionGuard } from './common/guards/session.guard.js';
import { IpThrottlerGuard, UserThrottlerGuard } from './common/throttling/throttler.guards.js';
import { ThrottlingModule } from './common/throttling/throttling.module.js';
import { ConceptsModule } from './concepts/concepts.module.js';
import { CoreModule } from './core.module.js';
import { EvaluationsModule } from './evaluations/evaluations.module.js';
import { HealthController } from './health/health.controller.js';
import { LaboratoriesModule } from './laboratories/laboratories.module.js';
import { MetricsModule } from './metrics/metrics.module.js';
import { ProgressStoreModule } from './progress/progress-store.module.js';
import { ProgressModule } from './progress/progress.module.js';
import { QueuesModule } from './queues/queues.module.js';
import { SubjectsModule } from './subjects/subjects.module.js';
import { TeachingModule } from './teaching/teaching.module.js';

@Module({
  imports: [
    CoreModule,
    QueuesModule,
    MetricsModule,
    ThrottlingModule,
    ProgressStoreModule,
    AuthModule,
    SubjectsModule,
    EvaluationsModule,
    ConceptsModule,
    LaboratoriesModule,
    ProgressModule,
    TeachingModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    // El orden importa: primero lo barato, y nada se autoriza sin identidad.
    { provide: APP_GUARD, useClass: IpThrottlerGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_GUARD, useClass: UserThrottlerGuard },
  ],
})
export class AppModule {}
