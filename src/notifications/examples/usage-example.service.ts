import { Injectable } from '@nestjs/common';
import { PushNotificationService } from '../push-notification.service';

@Injectable()
export class NotificationUsageExampleService {
  constructor(
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  /**
   * Example method to send a notification to a user when their account is updated
   * @param userId The user ID
   */
  async sendAccountUpdateNotification(userId: string) {
    await this.pushNotificationService.sendNotificationToUser(
      userId,
      'Account Updated',
      'Your account information has been successfully updated.',
      { 
        type: 'account_update',
        timestamp: new Date().toISOString()
      }
    );
  }

  /**
   * Example method to send a security notification to all user devices
   * @param userId The user ID
   */
  async sendSecurityAlert(userId: string) {
    await this.pushNotificationService.sendNotificationToUser(
      userId,
      'Security Alert',
      'A new device was used to access your account.',
      { 
        type: 'security_alert',
        timestamp: new Date().toISOString()
      }
    );
  }

  /**
   * Example method to send a notification to specific devices
   * @param deviceIds Array of device IDs
   */
  async sendMaintenanceNotification(deviceIds: string[]) {
    await this.pushNotificationService.sendNotificationToDevices(
      deviceIds,
      'Maintenance Notice',
      'The application will be undergoing maintenance in 1 hour.',
      { 
        type: 'maintenance',
        timestamp: new Date().toISOString()
      }
    );
  }
}