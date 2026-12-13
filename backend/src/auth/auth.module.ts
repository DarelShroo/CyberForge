import { Module } from '@nestjs/common';
import { LegacyModule } from '../legacy-import/legacy.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({ imports: [LegacyModule], controllers: [AuthController], providers: [AuthService] })
export class AuthModule {}
