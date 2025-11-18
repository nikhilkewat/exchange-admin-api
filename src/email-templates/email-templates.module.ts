import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
// Import EmailTemplate components
import { EmailTemplateService } from './services/email-template.service';
import { EmailTemplateController } from './controllers/email-template.controller';
// Import AuthModule for RolesGuard and RoleValidationService
import { AuthModule } from '../auth/auth.module';
// Import NotificationsModule to use SesEmailService
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [AuthModule, NotificationsModule],
  controllers: [
    EmailTemplateController, // Add EmailTemplate controller
  ],
  providers: [
    PrismaService,
    EmailTemplateService, // Add EmailTemplate service
  ],
  exports: [
    EmailTemplateService, // Export EmailTemplate service
  ],
})
export class EmailTemplatesModule {}