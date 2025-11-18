import { Module } from '@nestjs/common';
import { PushNotificationService } from './push-notification.service';
import { SesEmailService } from './ses-email.service';
import { TransactionNotificationService } from './transaction-notification.service';
import { NotificationsController } from './notifications.controller';
import { PublicNotificationsController } from './public-notifications.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [NotificationsController, PublicNotificationsController],
  providers: [PushNotificationService, SesEmailService, TransactionNotificationService],
  exports: [PushNotificationService, SesEmailService, TransactionNotificationService],
})
export class NotificationsModule {}