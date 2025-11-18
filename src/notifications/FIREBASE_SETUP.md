# Firebase Setup Guide

This guide explains how to set up Firebase Cloud Messaging for the Push Notification Service.

## Prerequisites

1. A Firebase project (create one at https://console.firebase.google.com/)
2. A service account key for your Firebase project

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or select an existing project
3. Follow the setup wizard to create your project

## Step 2: Enable Cloud Messaging

1. In your Firebase project, go to the "Project settings"
2. In the "General" tab, scroll down to "Your apps" section
3. If you haven't already, add your mobile app(s) to the project

## Step 3: Create a Service Account Key

1. In your Firebase project, go to "Project settings"
2. Click on the "Service accounts" tab
3. Click "Generate new private key"
4. Confirm by clicking "Generate key"
5. Save the downloaded JSON file securely (e.g., as `service-account-key.json`)

## Step 4: Configure Environment Variables

You can configure Firebase in one of two ways:

### Option 1: Using Service Account Key File (Recommended)

Set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to point to your service account key file:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account-key.json"
```

Or in your `.env` file:
```env
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
```

### Option 2: Using Individual Environment Variables

Extract the necessary values from your service account key JSON file and set them as environment variables:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Note: When using the private key as an environment variable, ensure you properly escape newline characters.

## Step 5: Update Mobile App Configuration

In your mobile application, you'll need to:

1. Add the Firebase SDK
2. Configure the SDK with your Firebase project credentials
3. Request permission to send push notifications
4. Retrieve the FCM token and send it to your backend

Example for Android (Kotlin):
```kotlin
FirebaseMessaging.getInstance().token.addOnCompleteListener(OnCompleteListener { task ->
    if (!task.isSuccessful) {
        Log.w(TAG, "Fetching FCM registration token failed", task.exception)
        return@OnCompleteListener
    }

    // Get new FCM registration token
    val token = task.result

    // Send token to your backend
    sendTokenToBackend(token)
})
```

Example for iOS (Swift):
```swift
Messaging.messaging().token { token, error in
    if let error = error {
        print("Error fetching FCM registration token: \(error)")
    } else if let token = token {
        // Send token to your backend
        self.sendTokenToBackend(token: token)
    }
}
```

## Testing the Setup

To verify your Firebase setup is working correctly:

1. Start your application
2. Check the logs for "Firebase Admin SDK initialized successfully"
3. Use the API endpoints to send a test notification

Example test request:
```bash
curl -X POST http://localhost:3000/notifications/send-to-devices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "deviceIds": ["test-device-id"],
    "title": "Test Notification",
    "body": "This is a test notification"
  }'
```

## Troubleshooting

### Common Issues

1. **Firebase Admin SDK initialization failed**
   - Check that your service account key file path is correct
   - Verify that the service account has the necessary permissions

2. **Authentication errors**
   - Ensure your service account key is not expired
   - Check that the Firebase project ID is correct

3. **Permission denied errors**
   - Verify that your service account has the "Firebase Cloud Messaging API" enabled

### Logs

Check your application logs for error messages related to Firebase initialization and message sending. The Push Notification Service logs errors with the prefix "Failed to send notification".

## Security Considerations

1. Keep your service account key file secure and never commit it to version control
2. Use environment-specific service accounts for development, staging, and production
3. Regularly rotate your service account keys
4. Monitor your Firebase project for unusual activity