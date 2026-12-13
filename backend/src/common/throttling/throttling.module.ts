import { Global, Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { CounterService } from '../../cache/counter.service.js';
import { AppConfig } from '../../config/app-config.js';
import { RedisThrottlerStorage } from './redis-throttler.storage.js';

const MINUTE = 60_000;

@Global()
@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      inject: [AppConfig, CounterService],
      useFactory: (config: AppConfig, counters: CounterService) => ({
        storage: new RedisThrottlerStorage(counters),
        setHeaders: true,
        throttlers: [
          { name: 'ip', ttl: MINUTE, limit: config.ipRateLimit },
          { name: 'user', ttl: MINUTE, limit: config.apiRateLimit },
          { name: 'auth', ttl: 10 * MINUTE, limit: config.authRateLimit },
          { name: 'lab-start', ttl: 10 * MINUTE, limit: config.labStartRateLimit },
        ],
      }),
    }),
  ],
  exports: [ThrottlerModule],
})
export class ThrottlingModule {}
