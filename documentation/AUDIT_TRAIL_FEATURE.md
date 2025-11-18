# Audit Trail Feature

## Overview
The Audit Trail feature provides comprehensive logging of all API endpoint requests and responses for security, compliance, and debugging purposes. Every HTTP request to the API is automatically logged with detailed information. Additionally, administrative actions in the User Management service are enhanced with detailed audit trails.

## Implementation Details

### Database Schema
The audit logs are stored in the `AuditLog` table with the following structure:

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Unique identifier for the audit log entry |
| userId | UUID | User ID associated with the action (if authenticated) |
| action | TEXT | Description of the action (e.g., "GET /users") |
| method | TEXT | HTTP method (GET, POST, PUT, DELETE, etc.) |
| url | TEXT | Requested URL |
| userAgent | TEXT | User agent string from the request |
| ipAddress | TEXT | IP address of the requester |
| statusCode | INTEGER | HTTP response status code |
| requestBody | TEXT | Request body (truncated to 1000 characters) |
| responseBody | TEXT | Response body (truncated to 1000 characters) |
| responseTime | INTEGER | Response time in milliseconds |
| timestamp | TIMESTAMP | Timestamp of the request |

### Automatic Logging
All HTTP requests are automatically logged through middleware without requiring changes to individual controllers or services.

### Enhanced User Management Audit Trails
Administrative actions performed through the User Management service are enhanced with detailed audit information:

1. **Role Management Actions** (assign_role, remove_role):
   - Role name and ID
   - Action description
   - Timestamp

2. **Account Status Actions** (suspend_account, ban_account, freeze_withdrawals):
   - Previous and new status values
   - Action description
   - Timestamp

3. **Security Actions** (reset_2fa, trigger_password_reset):
   - Action description
   - Related security information
   - Timestamp

4. **Fee Tier Actions** (edit_fee_tier):
   - Previous and new fee tier values
   - Action description
   - Timestamp

This enhanced audit trail provides comprehensive visibility into all administrative actions performed on user accounts.

### API Endpoints
The following endpoints are available to access audit logs:

1. `GET /audit` - Retrieve all audit logs with pagination
2. `GET /audit/user/:userId` - Retrieve audit logs for a specific user
3. `GET /audit/my-logs` - Retrieve audit logs for the currently authenticated user

## Usage Examples

### Get All Audit Logs
```bash
curl -X GET "http://localhost:8000/audit?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get User-Specific Audit Logs
```bash
curl -X GET "http://localhost:8000/audit/user/USER_ID?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Current User's Audit Logs
```bash
curl -X GET "http://localhost:8000/audit/my-logs?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example Audit Log Entry for User Management Action
```json
{
  "id": "audit-log-uuid",
  "userId": "target-user-uuid",
  "action": "Legacy User Management: assign_role",
  "method": "INTERNAL",
  "url": "legacy-user-management-service",
  "userAgent": null,
  "ipAddress": null,
  "statusCode": null,
  "requestBody": "{\"actionType\":\"assign_role\",\"actionDescription\":\"Assigned role to user\",\"roleName\":\"ADMIN\",\"roleId\":\"role-uuid\",\"timestamp\":\"2025-01-16T10:30:00.000Z\"}",
  "responseBody": null,
  "responseTime": null,
  "timestamp": "2025-01-16T10:30:00.000Z"
}
```

## Security Considerations
- Sensitive data in request/response bodies is automatically truncated to prevent storing confidential information
- Only authorized users with appropriate permissions can access audit logs
- All audit logs are stored securely in the database with proper access controls

## Performance Considerations
- Indexes are created on frequently queried columns (userId, action, timestamp) for optimal performance
- Large request/response bodies are truncated to limit database storage requirements
- Asynchronous logging is used to minimize impact on API response times

## Compliance
This feature helps meet compliance requirements by providing:
- Complete traceability of all system actions
- Non-repudiation of user activities
- Detailed forensic analysis capabilities
- Audit trail for security investigations