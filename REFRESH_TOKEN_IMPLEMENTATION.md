# Refresh Token Implementation Guide

## Overview

This implementation adds refresh token functionality to the authentication system, ensuring consistent token response formats across all authentication methods (email/password login and Google OAuth), and provides a comprehensive JWT verification middleware.

## Key Features Implemented

### 1. Refresh Token System
- **Secure Token Generation**: Cryptographically secure refresh tokens using `crypto.randomBytes()`
- **Database Storage**: Refresh tokens stored in `RefreshTokens` table with expiration and revocation support
- **Token Rotation**: Optional token rotation on refresh (can be enabled in future)
- **Automatic Cleanup**: Method to clean up expired and revoked tokens

### 2. Consistent Response Format
**All authentication methods now return the same structure:**
```json
{
  \"access_token\": \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\",
  \"refresh_token\": \"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6\",
  \"expires_at\": \"2025-01-16T11:45:00.000Z\",
  \"user\": {
    \"id\": \"uuid-v4-string\",
    \"email\": \"user@example.com\",
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"isVerified\": \"NOTREADY\",
    \"createdAt\": \"2025-01-16T10:30:00.000Z\"
  }
}
```

### 3. JWT Verification Middleware
- **Consistent Token Validation**: Standardized JWT verification across all protected routes
- **User Status Checking**: Validates user account status (blocked/disabled)
- **Error Handling**: Proper error responses for expired, invalid, or missing tokens

## Database Schema Changes

### RefreshTokens Table
```prisma
model RefreshTokens {
  id        String   @id @default(dbgenerated(\"uuid_generate_v4()\"))
  token     String   @unique
  userId    String
  expiresAt DateTime
  createdAt DateTime @default(now())
  updatedAt DateTime?
  isRevoked Boolean  @default(false)
  deviceId  String?
  ipAddress String?
  userAgent String?
  Users     Users    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([token])
  @@index([expiresAt])
}
```

### Users Table Update
```prisma
model Users {
  // ... existing fields ...
  RefreshTokens RefreshTokens[]
  // ... existing relations ...
}
```

## API Endpoints

### 1. POST /auth/register
**Request:**
```json
{
  \"email\": \"user@example.com\",
  \"password\": \"strongpassword\",
  \"firstName\": \"John\",
  \"lastName\": \"Doe\"
}
```

**Response (201):**
```json
{
  \"access_token\": \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\",
  \"refresh_token\": \"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6\",
  \"expires_at\": \"2025-01-16T11:45:00.000Z\",
  \"user\": {
    \"id\": \"uuid-v4-string\",
    \"email\": \"user@example.com\",
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"isVerified\": \"NOTREADY\",
    \"createdAt\": \"2025-01-16T10:30:00.000Z\"
  }
}
```

### 2. POST /auth/login
**Request:**
```json
{
  \"email\": \"user@example.com\",
  \"password\": \"strongpassword\"
}
```

**Response (200):**
```json
{
  \"access_token\": \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\",
  \"refresh_token\": \"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6\",
  \"expires_at\": \"2025-01-16T11:45:00.000Z\",
  \"user\": {
    \"id\": \"uuid-v4-string\",
    \"email\": \"user@example.com\",
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"isVerified\": \"NOTREADY\",
    \"createdAt\": \"2025-01-16T10:30:00.000Z\"
  }
}
```

### 3. POST /auth/refresh (NEW)
**Request:**
```json
{
  \"refresh_token\": \"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6\"
}
```

**Response (200):**
```json
{
  \"access_token\": \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\",
  \"expires_at\": \"2025-01-16T11:45:00.000Z\"
}
```

### 4. POST /auth/logout (NEW)
**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
```json
{
  \"refresh_token\": \"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6\"
}
```

**Response (200):**
```json
{
  \"message\": \"Logged out successfully\"
}
```

### 5. POST /auth/google/token
**Request:**
```json
{
  \"idToken\": \"eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...\"
}
```

**Response (200):** *(Same consistent format as login/register)*
```json
{
  \"access_token\": \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\",
  \"refresh_token\": \"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6\",
  \"expires_at\": \"2025-01-16T11:45:00.000Z\",
  \"user\": {
    \"id\": \"uuid-v4-string\",
    \"email\": \"user@gmail.com\",
    \"firstName\": \"John\",
    \"lastName\": \"Doe\",
    \"isVerified\": \"NOTREADY\",
    \"createdAt\": \"2025-01-16T10:30:00.000Z\"
  }
}
```

### 6. GET /auth/google/callback
**Response:** HTML page with embedded JavaScript that includes both `access_token` and `refresh_token`

## Environment Variables

### Required Environment Variables
```env
# Database
EXCHANGE_ORDER_DB_URL=\"postgresql://username:password@localhost:5432/database_name\"

# JWT Configuration
JWT_SECRET=\"your_jwt_secret_key\"
JWT_EXPIRES_IN=\"15m\"  # Short-lived access tokens
REFRESH_TOKEN_EXPIRES_IN=\"7d\"  # Long-lived refresh tokens

# Google OAuth
GOOLE_CLIENT_ID=\"your_google_client_id\"
GOOGLE_CLIENT_SECRET=\"your_google_client_secret\"

# Frontend URL for OAuth callback
FRONTEND_URL=\"http://localhost:3000\"
```

## Implementation Details

### Token Expiration Strategy
- **Access Tokens**: Short-lived (15 minutes by default)
- **Refresh Tokens**: Long-lived (7 days by default)
- **Configurable**: Both can be configured via environment variables

### Security Features
1. **Cryptographically Secure Refresh Tokens**: Using `crypto.randomBytes(32)`
2. **Token Revocation**: Ability to revoke individual or all user tokens
3. **Automatic Cleanup**: Method to remove expired/revoked tokens
4. **User Status Validation**: Checks for blocked/disabled accounts
5. **Device Tracking**: Optional device and IP tracking for refresh tokens

### Error Handling
- **401 Unauthorized**: Invalid credentials, expired tokens, blocked accounts
- **400 Bad Request**: Validation errors, malformed requests
- **Consistent Error Format**: Standardized error responses across all endpoints

## Database Migration Steps

1. **Add RefreshTokens model to schema.prisma** ✅
2. **Update Users model with RefreshTokens relation** ✅
3. **Generate and run migration:**
   ```bash
   npx prisma migrate dev --name add-refresh-tokens
   npx prisma generate
   ```

## Client Integration Guide

### Frontend Token Management
```javascript
// Store tokens after login/register
const response = await fetch('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const { access_token, refresh_token, expires_at } = await response.json();

// Store tokens securely
localStorage.setItem('access_token', access_token);
localStorage.setItem('refresh_token', refresh_token);
localStorage.setItem('token_expires_at', expires_at);

// Automatic token refresh
const refreshTokenIfNeeded = async () => {
  const expiresAt = new Date(localStorage.getItem('token_expires_at'));
  const now = new Date();
  
  // Refresh if token expires in next 5 minutes
  if (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000) {
    const refreshToken = localStorage.getItem('refresh_token');
    
    const response = await fetch('/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken })
    });
    
    if (response.ok) {
      const { access_token, expires_at } = await response.json();
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('token_expires_at', expires_at);
    }
  }
};

// Use with API calls
const apiCall = async (url, options = {}) => {
  await refreshTokenIfNeeded();
  
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    }
  });
};
```

### Logout Implementation
```javascript
const logout = async () => {
  const refreshToken = localStorage.getItem('refresh_token');
  const accessToken = localStorage.getItem('access_token');
  
  // Revoke refresh token on server
  await fetch('/auth/logout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({ refresh_token: refreshToken })
  });
  
  // Clear local storage
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('token_expires_at');
};
```

## Testing the Implementation

### 1. Test User Registration
```bash
curl -X POST http://localhost:3000/auth/register \\n  -H \"Content-Type: application/json\" \\n  -d '{
    \"email\": \"test@example.com\",
    \"password\": \"password123\",
    \"firstName\": \"John\",
    \"lastName\": \"Doe\"
  }'
```

### 2. Test User Login
```bash
curl -X POST http://localhost:3000/auth/login \\n  -H \"Content-Type: application/json\" \\n  -d '{
    \"email\": \"test@example.com\",
    \"password\": \"password123\"
  }'
```

### 3. Test Token Refresh
```bash
curl -X POST http://localhost:3000/auth/refresh \\n  -H \"Content-Type: application/json\" \\n  -d '{
    \"refresh_token\": \"YOUR_REFRESH_TOKEN_HERE\"
  }'
```

### 4. Test Protected Route
```bash
curl -X GET http://localhost:3000/auth/profile \\n  -H \"Authorization: Bearer YOUR_ACCESS_TOKEN_HERE\"
```

### 5. Test Logout
```bash
curl -X POST http://localhost:3000/auth/logout \\n  -H \"Content-Type: application/json\" \\n  -H \"Authorization: Bearer YOUR_ACCESS_TOKEN_HERE\" \\n  -d '{
    \"refresh_token\": \"YOUR_REFRESH_TOKEN_HERE\"
  }'
```

## Benefits of This Implementation

### 1. Enhanced Security
- Short-lived access tokens reduce attack surface
- Refresh tokens can be revoked immediately
- User status is validated on every request

### 2. Consistent Experience
- Same response format across all authentication methods
- Unified token verification middleware
- Standardized error handling

### 3. Scalability
- Database-backed token management
- Automatic cleanup of expired tokens
- Device and session tracking capabilities

### 4. Developer Experience
- Comprehensive Swagger documentation
- Clear error messages
- Easy client integration patterns

The refresh token system is now fully implemented with consistent response formats across all authentication methods, ensuring a seamless experience for both developers and end users.