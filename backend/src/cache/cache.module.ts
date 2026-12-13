import { Global, Module } from '@nestjs/common';
import { CacheService } from './cache.service.js';
import { CounterService } from './counter.service.js';
import { RedisService } from './redis.service.js';

@Global()
@Module({
  providers: [RedisService, CacheService, CounterService],
  exports: [RedisService, CacheService, CounterService],
})
export class CacheModule {}
