import { Module } from '@nestjs/common';
import { LaboratoriesModule } from '../laboratories/laboratories.module.js';
import { ProgressController } from './progress.controller.js';
import { ProgressService } from './progress.service.js';

@Module({ imports: [LaboratoriesModule], controllers: [ProgressController], providers: [ProgressService] })
export class ProgressModule {}
