import { Module } from '@nestjs/common';
import { LegacyClaimService } from './legacy-claim.service.js';
import { LegacyImporterService } from './legacy-importer.service.js';
import { LegacyWriterService } from './legacy-writer.service.js';

@Module({
  providers: [LegacyWriterService, LegacyClaimService, LegacyImporterService],
  exports: [LegacyClaimService, LegacyImporterService],
})
export class LegacyModule {}
