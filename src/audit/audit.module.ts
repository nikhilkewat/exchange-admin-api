import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { AuditInterceptor } from './audit.interceptor';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
  ],
  controllers: [AuditController],
  providers: [
    AuditService,
    AuditInterceptor,
  ],
  exports: [
    AuditService,
    AuditInterceptor,
  ],
})
export class AuditModule {}