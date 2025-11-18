# User Management Module

This module provides comprehensive user management functionality with role-based access control and dynamic permission validation.

## Features

- **View All Users**: Paginated list of all users with comprehensive filtering
- **View Pending KYC Users**: Paginated list of users with pending KYC and days since submission
- **User Details**: Detailed user information including roles and permissions
- **Advanced Filtering**: Filter by email, name, status, roles, and creation dates
- **Special Pagination**: Use `limit=0` to retrieve all users without pagination
- **Role Integration**: Users are displayed with their assigned roles and role counts

## Endpoints

### GET /user-management/users
Retrieve all users with pagination and filtering support.

**Query Parameters:**
- `page` (optional): Page number (default: 1, ignored when limit=0)
- `limit` (optional): Items per page (default: 10, use 0 for all users)
- `sortBy` (optional): Sort field (default: createdAt)
- `sortOrder` (optional): Sort order asc/desc (default: desc)
- `email` (optional): Filter by email (partial match)
- `firstName` (optional): Filter by first name (partial match)
- `lastName` (optional): Filter by last name (partial match)
- `username` (optional): Search by username (matches first name or last name)
- `phone` (optional): Filter by phone number (partial match)
- `isBlocked` (optional): Filter by blocked status
- `isDisabledAccount` (optional): Filter by disabled status
- `isVerified` (optional): Filter by verification status
- `role` (optional): Filter by role name
- `accountStatus` (optional): Filter by account status (Active/Suspended)
- `createdAfter` (optional): Filter users created after date (YYYY-MM-DD)
- `createdBefore` (optional): Filter users created before date (YYYY-MM-DD)

**Special Behavior:**
When `limit=0` is used, the API returns ALL users without pagination:
- `totalPages` will be 1
- `hasNext` and `hasPrev` will be false
- `limit` in response will equal `total`
- `page` parameter is ignored

### GET /user-management/users/pending-kyc
Retrieve users with pending KYC status, including days since submission.

**Query Parameters:**
- `page` (optional): Page number (default: 1, ignored when limit=0)
- `limit` (optional): Items per page (default: 10, use 0 for all users)
- `sortBy` (optional): Sort field (default: docSubmissionDate)
- `sortOrder` (optional): Sort order asc/desc (default: asc)

### GET /user-management/users/:id
Retrieve detailed information about a specific user.

## Security

This module implements the project's dynamic permission-based security model:

- **Authentication**: JWT token required (`@UseGuards(AuthGuard('jwt'))`)
- **Role Validation**: Dynamic role checking (`@UseGuards(RolesGuard)`)
- **Permission Control**: Page-specific permissions (`@UseGuards(PermissionsGuard)`)
- **Required Permission**: `user-management` page with `canview` action

## Module Structure

```
src/user-management/
├── controllers/
│   └── user-management.controller.ts
├── services/
│   └── user-management.service.ts
├── dto/
│   └── user.dto.ts
├── index.ts
└── user-management.module.ts
```

## Integration

The module is automatically integrated into the main application through:
- `AppModule` imports `UserManagementModule`
- Database page 'user-management' is created via setup script
- Shared pagination schemas from role-management module
- Existing authentication guards and decorators

## Usage Examples

**Get all users (paginated):**
```
GET /user-management/users?page=1&limit=10
```

**Get all users (no pagination):**
```
GET /user-management/users?limit=0
```

**Get users with pending KYC:**
```
GET /user-management/users/pending-kyc
```

**Get all users with pending KYC (no pagination):**
```
GET /user-management/users/pending-kyc?limit=0
```

**Filter users by role and status:**
```
GET /user-management/users?role=ADMIN&isBlocked=false&limit=20
```

**Filter users by creation date:**
```
GET /user-management/users?createdAfter=2025-01-01&createdBefore=2025-12-31
```

**Search users by username:**
```
GET /user-management/users?username=John
```

**Filter users by phone number:**
```
GET /user-management/users?phone=123
```

**Filter users by account status:**
```
GET /user-management/users?accountStatus=Active
```

**Combined search with multiple filters:**
```
GET /user-management/users?username=John&accountStatus=Active&isVerified=APPROVED
```