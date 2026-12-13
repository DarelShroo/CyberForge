import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AdminController } from './admin.controller.js';
import { SystemService } from './system.service.js';

@Module({ imports: [UsersModule], controllers: [AdminController], providers: [SystemService] })
export class AdminModule {}
