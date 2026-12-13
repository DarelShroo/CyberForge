import { Global, Module } from '@nestjs/common';
import { ProgressRepository } from './progress.repository.js';

/** Solo el acceso a datos: lo comparten asignaturas, evaluaciones, laboratorios y progreso. */
@Global()
@Module({ providers: [ProgressRepository], exports: [ProgressRepository] })
export class ProgressStoreModule {}
