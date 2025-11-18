# Push Notification Service

The Push Notification Service provides functionality to send push notifications to mobile devices using Firebase Cloud Messaging (FCM).

## Overview

This service allows the application to send real-time notifications to users' mobile devices. It integrates with Firebase Cloud Messaging and uses the existing [user_devices](file:///c%3A/PARTITIONWORK/LedgerLine/Exchange/rk-exchange-admin-api/rk-exchange-admin-api/prisma/schema.prisma#L541-L556) table to manage device registrations.

## Features

- Send notifications to individual devices
- Send notifications to all devices of a specific user
- Send notifications to multiple devices at once
- Register and unregister devices
- Handle FCM token management

## Prerequisites

1. Firebase Admin SDK installed (`firebase-admin`)
2. Firebase service account credentials configured
3. Access to the [user_devices](file:///c%3A/PARTITIONWORK/LedgerLine/Exchange/rk-exchange-admin-api/rk-exchange-admin-api/prisma/schema.prisma#L541-L556) table in the database

## Environment Configuration

To use the push notification service, you need to configure Firebase credentials. This can be done in several ways:

1. **Service Account Key File**: Set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to point to your service account key file:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account-key.json"
   ```

2. **Environment Variables**: Configure the following environment variables:
   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=your-client-email
   FIREBASE_PRIVATE_KEY=your-private-key
   ```

## API Endpoints

All endpoints are prefixed with `/notifications` and require authentication with appropriate permissions.

### Send Notification to Devices
**POST** `/notifications/send-to-devices`

Send a push notification to specific devices by their IDs.

#### Request Body
```json
{
  "deviceIds": ["device-id-1", "device-id-2"],
  "title": "Notification Title",
  "body": "Notification Body",
  "data": {
    "key1": "value1",
    "key2": "value2"
  }
}
```

#### Response
```json
{
  "success": 2,
  "failure": 0
}
```

### Send Notification to User
**POST** `/notifications/send-to-user`

Send a push notification to all active devices of a specific user.

#### Request Body
```json
{
  "userId": "user-id-123",
  "title": "Notification Title",
  "body": "Notification Body",
  "data": {
    "key1": "value1",
    "key2": "value2"
  }
}
```

#### Response
```json
{
  "success": 3,
  "failure": 0
}
```

### Register Device
**POST** `/notifications/register-device`

Register a device with its FCM token for push notifications.

#### Request Body
```json
{
  "userId": "user-id-123",
  "deviceId": "device-id-456",
  "fcmToken": "fcm-token-789"
}
```

#### Response
```json
{
  "success": true
}
```

### Unregister Device
**POST** `/notifications/unregister-device`

Unregister a device from receiving push notifications.

#### Request Body
```json
{
  "deviceId": "device-id-456"
}
```

#### Response
```json
{
  "success": true
}
```

## Service Methods

The [PushNotificationService](file:///c%3A/PARTITIONWORK/LedgerLine/Exchange/rk-exchange-admin-api/rk-exchange-admin-api/src/notificati) provides the following methods for programmatic use:

### sendNotificationToDevice(deviceId, title, body, data?)
Send a push notification to a specific device.

### sendNotificationToDevices(deviceIds, title, body, data?)
Send a push notification to multiple devices.

### sendNotificationToUser(userId, title, body, data?)
Send a push notification to all active devices of a user.

### registerDevice(userId, deviceId, fcmToken)
Register a device with its FCM token.

### unregisterDevice(deviceId)
Unregister a device from receiving notifications.

## Permissions

All notification endpoints require the `notifications` permission with the `canupdate` action.

## Error Handling

The service includes comprehensive error handling:
- Device not found errors
- Firebase messaging errors
- Database connection errors
- Invalid FCM tokens

All errors are logged and appropriate responses are returned to the client.

## Testing

Unit tests are included for the service layer. Run tests with:
```bash
npm run test
```

## Integration

To integrate push notifications into other parts of your application:

1. Import the [NotificationsModule](file:///c%3A/PARTITIONWORK/LedgerLine/Exchange/rk-exchange-admin-api/rk-exchange-admin-api/src/notificati) into your feature module
2. Inject the [PushNotificationService](file:///c%3A/PARTITIONWORK/LedgerLine/Exchange/rk-exchange-admin-api/rk-exchange-admin-api/src/notificati) where needed
3. Call the appropriate methods to send notifications

Example:
```typescript
import { PushNotificationService } from '../notifications/push-notification.service';

constructor(private pushNotificationService: PushNotificationService) {}

async sendNotification() {
  await this.pushNotificationService.sendNotificationToUser(
    'user-id-123',
    'Hello',
    'World',
    { type: 'greeting' }
  );
}
```