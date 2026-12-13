import { Module } from '@nestjs/common';
import { ContentProcessor } from './catalog/content.processor.js';
import { CoreModule } from './core.module.js';
import { MailProcessor } from './mail/mail.processor.js';
import { MailerService } from './mail/mailer.service.js';
import { MaintenanceProcessor } from './maintenance/maintenance.processor.js';
import { MetricsModule } from './metrics/metrics.module.js';
import { QueuesModule } from './queues/queues.module.js';

/** Proceso worker: consume las colas. No sirve la API ni habla con los laboratorios. */
@Module({
  imports: [CoreModule, QueuesModule, MetricsModule],
  providers: [MailerService, MailProcessor, ContentProcessor, MaintenanceProcessor],
})
export class WorkerModule {}
