import { Module } from '@nestjs/common';
import { AuditModule } from './audit/audit.module.js';
import { AuthCoreModule } from './auth/auth-core.module.js';
import { CacheModule } from './cache/cache.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { LoggingModule } from './common/logging.module.js';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';

/** Infraestructura común a los tres procesos: API, worker y línea de órdenes. */
@Module({
  imports: [ConfigModule, LoggingModule, DatabaseModule, CacheModule, AuditModule, AuthCoreModule, CatalogModule],
})
export class CoreModule {}
