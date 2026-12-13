import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { redisOptions } from '../cache/redis.service.js';
import { AppConfig } from '../config/app-config.js';
import { JobsService } from './jobs.service.js';
import { ALL_QUEUES, DEFAULT_JOB_OPTIONS, QUEUE_PREFIX } from './queues.js';

/** Lado productor de las colas: lo usan la API y el worker. */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [AppConfig],
      useFactory: (config: AppConfig) => ({
        connection: {
          ...redisOptions(config.redisUrl),
          // Si Redis no está, encolar falla al momento en vez de dejar la petición colgada.
          enableOfflineQueue: false,
          retryStrategy: (times: number) => Math.min(times * 200, 5_000),
        },
        prefix: QUEUE_PREFIX,
        defaultJobOptions: DEFAULT_JOB_OPTIONS,
      }),
    }),
    BullModule.registerQueue(...ALL_QUEUES.map((name) => ({ name }))),
  ],
  providers: [JobsService],
  exports: [BullModule, JobsService],
})
export class QueuesModule {}
