import { Module } from '@nestjs/common';
import { ConceptsController } from './concepts.controller.js';
import { ConceptsService } from './concepts.service.js';

@Module({ controllers: [ConceptsController], providers: [ConceptsService] })
export class ConceptsModule {}
