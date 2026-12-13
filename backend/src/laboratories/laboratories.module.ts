import { Module } from '@nestjs/common';
import { LabRunnerClient, LabRuntime } from './lab-clients.js';
import { LabEnvironmentService } from './lab-environment.service.js';
import { LaboratoriesController } from './laboratories.controller.js';
import { LaboratoriesService } from './laboratories.service.js';

@Module({
  controllers: [LaboratoriesController],
  providers: [{ provide: LabRuntime, useClass: LabRunnerClient }, LabEnvironmentService, LaboratoriesService],
  exports: [LabEnvironmentService],
})
export class LaboratoriesModule {}
