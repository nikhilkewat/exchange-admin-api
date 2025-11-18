import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { PrismaService } from '../prisma/prisma.service';
import * as path from 'path';

@Injectable()
export class PushNotificationService {
  private readonly logger = new Logger(PushNotificationService.name);

  constructor(private prisma: PrismaService) {
    // Initialize Firebase Admin SDK
    this.initializeFirebase();
  }

  private initializeFirebase() {
    try {
      // Check if Firebase is already initialized
      if (admin.apps.length === 0) {
        // Initialize Firebase with service account credentials
        const serviceAccountPath = path.join(process.cwd(), 'rk-exchange-account-key.json');
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccountPath),
        });
      }
      this.logger.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Firebase Admin SDK', error);
    }
  }

  /**
   * Send push notification to a specific device
   * @param deviceId The device ID to send notification to
   * @param title Notification title
   * @param body Notification body
   * @param data Additional data payload
   */
  async sendNotificationToDevice(
    deviceId: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<boolean> {
    try {
      // Get the FCM token for the device
      const device = await this.prisma.user_devices.findFirst({
        where: {
          deviceid: deviceId,
          isactive: true,
        },
      });

      if (!device || !device.id) {
        this.logger.warn(`Device with ID ${deviceId} not found or inactive`);
        return false;
      }

      // Send notification
      const message = {
        token: device.id, // Assuming the device ID is the FCM token
        notification: {
          title,
          body,
        },
        data: data || {},
      };

      const response = await admin.messaging().send(message);
      this.logger.log(`Successfully sent message: ${response}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send notification to device ${deviceId}`, error);
      return false;
    }
  }

  /**
   * Send push notification to multiple devices
   * @param deviceIds Array of device IDs
   * @param title Notification title
   * @param body Notification body
   * @param data Additional data payload
   */
  async sendNotificationToDevices(
    deviceIds: string[],
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<{ success: number; failure: number }> {
    let success = 0;
    let failure = 0;

    for (const deviceId of deviceIds) {
      const result = await this.sendNotificationToDevice(deviceId, title, body, data);
      if (result) {
        success++;
      } else {
        failure++;
      }
    }

    return { success, failure };
  }

  /**
   * Send push notification to all active devices of a user
   * @param userId The user ID
   * @param title Notification title
   * @param body Notification body
   * @param data Additional data payload
   */
  async sendNotificationToUser(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<{ success: number; failure: number }> {
    // Get all active devices for the user
    const devices = await this.prisma.user_devices.findMany({
      where: {
        userid: userId,
        isactive: true,
      },
    });

    if (devices.length === 0) {
      this.logger.warn(`No active devices found for user ${userId}`);
      return { success: 0, failure: 0 };
    }

    try {
      const deviceIds = devices.map((device) => device.deviceid).filter((id): id is string => id !== null);
      return await this.sendNotificationToDevices(deviceIds, title, body, data);
    } catch (error) {
      this.logger.error(`Failed to send notification to user ${userId}`, error);
      // Return failure count based on the number of devices we attempted to notify
      return { success: 0, failure: devices.length };
    }
  }

  /**
   * Register a device with FCM token
   * @param userId The user ID
   * @param deviceId The device ID
   * @param fcmToken The FCM token
   */
  async registerDevice(
    userId: string,
    deviceId: string,
    fcmToken: string,
  ): Promise<boolean> {
    try {
      await this.prisma.user_devices.upsert({
        where: {
          userid_deviceid: {
            userid: userId,
            deviceid: deviceId,
          },
        },
        update: {
          id: fcmToken, // Store FCM token in the id field
          isactive: true,
          lastloginat: new Date(),
        },
        create: {
          userid: userId,
          deviceid: deviceId,
          id: fcmToken, // Store FCM token in the id field
          isactive: true,
          lastloginat: new Date(),
        },
      });

      this.logger.log(`Device ${deviceId} registered for user ${userId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to register device ${deviceId} for user ${userId}`, error);
      return false;
    }
  }

  /**
   * Unregister a device (mark as inactive)
   * @param deviceId The device ID
   */
  async unregisterDevice(deviceId: string): Promise<boolean> {
    try {
      await this.prisma.user_devices.updateMany({
        where: {
          deviceid: deviceId,
        },
        data: {
          isactive: false,
        },
      });

      this.logger.log(`Device ${deviceId} unregistered`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to unregister device ${deviceId}`, error);
      return false;
    }
  }
}