import { Module } from '@nestjs/common';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';
import { BlockConfirmationService } from './block-confirmation.service';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { PushNotificationService } from '../notifications/push-notification.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    HttpModule,
    ScheduleModule.forRoot(),
    NotificationsModule,
  ],
  controllers: [WebhooksController],
  providers: [WebhooksService, BlockConfirmationService, PushNotificationService],
  exports: [WebhooksService, BlockConfirmationService, PushNotificationService],
})
export class WebhooksModule {}