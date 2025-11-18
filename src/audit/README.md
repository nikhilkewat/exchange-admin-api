# Audit Module

## Overview
The Audit Module provides comprehensive logging functionality for all API endpoint requests and responses. It automatically captures detailed information about every HTTP request for security, compliance, and debugging purposes.

## Features
- Automatic logging of all HTTP requests and responses
- Detailed request/response information capture
- User identification for authenticated requests
- Performance metrics (response time)
- Secure storage in the database
- API endpoints for accessing audit logs
- Enhanced audit trails for user management actions with detailed information

## Architecture
The module consists of:
1. **AuditService** - Core service for logging and retrieving audit information
2. **AuditMiddleware** - Middleware that automatically captures all HTTP requests
3. **AuditController** - REST API endpoints for accessing audit logs
4. **AuditLog Model** - Database model for storing audit information

## Implementation Details

### Middleware
The `AuditMiddleware` automatically captures all HTTP requests and responses:
- Request method, URL, and headers
- Response status code and body
- User identification (for authenticated requests)
- IP address and user agent
- Response time metrics

### Data Storage
Audit logs are stored in the `AuditLog` database table with the following fields:
- `id` - Unique identifier
- `userId` - Associated user (if authenticated)
- `action` - Description of the action
- `method` - HTTP method
- `url` - Requested URL
- `userAgent` - Browser/user agent string
- `ipAddress` - Requester's IP address
- `statusCode` - HTTP response status code
- `requestBody` - Request body (truncated)
- `responseBody` - Response body (truncated)
- `responseTime` - Response time in milliseconds
- `timestamp` - When the request was made

### Enhanced User Management Audit Trails
The User Management service provides enhanced audit trails for administrative actions with detailed information:
- Action type and description
- Timestamp of action
- Previous and new status values (where applicable)
- Role information (for role-related actions)
- Fee tier changes (for fee tier actions)
- 2FA reset details (for 2FA reset actions)

This provides comprehensive visibility into all administrative actions performed on user accounts.

### Security Considerations
- Sensitive data in request/response bodies is automatically truncated to prevent storing confidential information
- Only authorized users with appropriate permissions can access audit logs
- All audit logs are stored securely in the database with proper access controls

## API Endpoints
1. `GET /audit` - Retrieve all audit logs with pagination
2. `GET /audit/user/:userId` - Retrieve audit logs for a specific user
3. `GET /audit/my-logs` - Retrieve audit logs for the currently authenticated user

## Usage
The audit functionality is automatically applied to all routes through middleware configuration in the AppModule. No additional setup is required for automatic logging.

To manually log actions in services, inject the AuditService and use the `logAction` method:

```typescript
constructor(private auditService: AuditService) {}

async someMethod(userId: string) {
  // ... method logic ...
  
  await this.auditService.logAction({
    userId,
    action: 'Custom Action Performed',
    method: 'INTERNAL',
    url: 'custom-service',
    timestamp: new Date(),
  });
}
```