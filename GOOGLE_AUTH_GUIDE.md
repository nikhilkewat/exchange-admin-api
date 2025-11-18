# Google Authentication Implementation Guide

## Overview

This implementation provides two methods for Google authentication:

1. **OAuth2 Flow**: Traditional redirect-based authentication
2. **Google Identity Services (GIS)**: Modern token-based authentication (recommended)

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Update the following variables:
- `GOOGLE_CLIENT_ID`: Your Google OAuth2 client ID
- `GOOGLE_CLIENT_SECRET`: Your Google OAuth2 client secret
- `GOOGLE_CALLBACK_URL`: OAuth callback URL (default: http://localhost:8000/auth/google/callback)
- `BACKEND_URL`: Your backend server URL
- `FRONTEND_URL`: Your frontend application URL

### 2. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth2 credentials:
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:8000`, `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:8000/auth/google/callback`

### 3. Testing the Implementation

Open `google-auth-test.html` in your browser to test different authentication methods:

#### Method 1: OAuth2 Flow
- Redirects user to Google login
- Google redirects back to `/auth/google/callback`
- Backend handles authentication and returns success page

#### Method 2: Google Identity Services (Recommended)
- Uses Google's latest authentication library
- Gets ID token in frontend
- Sends token to `/auth/google/token` endpoint
- Returns JWT token for API authentication

#### Method 3: Manual Token Testing
- For debugging purposes
- Allows manual testing of ID tokens

## API Endpoints

### Authentication Endpoints

#### `GET /auth/google`
Initiates OAuth2 flow by redirecting to Google

#### `GET /auth/google/callback`
Handles OAuth2 callback from Google

#### `POST /auth/google/token`
Accepts Google ID token and returns JWT

**Request Body:**
```json
{
  "idToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt.token.here"
}
```

## Frontend Integration

### Using Google Identity Services

```html
<script src="https://accounts.google.com/gsi/client" async defer></script>

<div id="g_id_onload"
     data-client_id="YOUR_GOOGLE_CLIENT_ID"
     data-context="signin"
     data-ux_mode="popup"
     data-callback="handleCredentialResponse">
</div>

<div class="g_id_signin"></div>

<script>
function handleCredentialResponse(response) {
  fetch('/auth/google/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: response.credential })
  })
  .then(res => res.json())
  .then(data => {
    // Store JWT token and redirect
    localStorage.setItem('authToken', data.token);
    // Redirect to protected area
  });
}
</script>
```

### Using OAuth2 Flow

```html
<a href="/auth/google">Login with Google</a>
```

## Security Considerations

1. **HTTPS in Production**: Always use HTTPS in production
2. **JWT Storage**: Store JWT tokens securely (httpOnly cookies recommended)
3. **Token Expiration**: Configure appropriate JWT expiration times
4. **CORS Configuration**: Configure CORS properly for your domain
5. **Environment Variables**: Never commit sensitive credentials to version control

## Troubleshooting

### Common Issues

1. **Invalid Client ID**: Ensure `GOOGLE_CLIENT_ID` matches your Google Console configuration
2. **Redirect URI Mismatch**: Verify callback URLs match in both Google Console and environment variables
3. **CORS Errors**: Add your frontend domain to authorized origins in Google Console
4. **Token Verification Failed**: Check that your Google Client Secret is correct

### Debug Logging

The implementation includes debug logging. Check your server console for:
- ID Token verification logs
- User creation/lookup logs
- Authentication success/failure logs

## Production Deployment

1. Update environment variables for production URLs
2. Configure HTTPS certificates
3. Update Google Console authorized origins and redirect URIs
4. Consider using environment-specific Google OAuth applications
5. Implement proper error handling and user feedback