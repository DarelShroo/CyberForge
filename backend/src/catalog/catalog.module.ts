import { Global, Module } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';
import { ContentPublisherService } from './content-publisher.service.js';

@Global()
@Module({ providers: [CatalogService, ContentPublisherService], exports: [CatalogService, ContentPublisherService] })
export class CatalogModule {}
