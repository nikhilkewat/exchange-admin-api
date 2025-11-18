# Admin User Registration and Management

This document describes how to register users as admins and retrieve lists of admin users.

## Registering a User as Admin

### Option 1: Register with Admin Role Directly

You can register a new user and assign the ADMIN role during registration by including the `roles` parameter in the request:

**Endpoint**: `POST /auth/register`

**Request Body**:
```json
{
  "email": "admin@example.com",
  "password": "strongpassword",
  "firstName": "Admin",
  "lastName": "User",
  "roles": ["ADMIN"]
}
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6",
  "expires_at": "2025-01-16T11:45:00.000Z",
  "user": {
    "id": "uuid-v4-string",
    "email": "admin@example.com",
    "firstName": "Admin",
    "lastName": "User",
    "isVerified": "NOTREADY",
    "createdAt": "2025-01-16T10:30:00.000Z",
    "roles": ["ADMIN"]
  }
}
```

### Option 2: Register as Regular User and Assign Admin Role Later

1. Register a regular user (they will automatically get the GUEST role):
   **Endpoint**: `POST /auth/register`
   ```json
   {
     "email": "admin@example.com",
     "password": "strongpassword",
     "firstName": "Admin",
     "lastName": "User"
   }
   ```

2. Assign the ADMIN role to the user:
   **Endpoint**: `POST /user-management/users/{userId}/assign-role`
   **Body**: `{ "roleName": "ADMIN" }`

## Getting All Admin Users

To retrieve a list of all users with the ADMIN role, use the following endpoint:

**Endpoint**: `GET /role-management/roles/users/ADMIN?page=1&limit=10`

**Response**:
```json
{
  "data": [
    {
      "id": "uuid-v4-string",
      "email": "admin@example.com",
      "firstName": "Admin",
      "lastName": "User",
      "roles": ["ADMIN"],
      "createdAt": "2025-01-16T10:30:00.000Z",
      "roleAssignedAt": "2025-01-16T10:30:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "hasNext": false,
  "hasPrev": false
}
```

## Additional Endpoints

### Remove Admin Role from User

**Endpoint**: `POST /user-management/users/{userId}/remove-role`
**Body**: `{ "roleName": "ADMIN" }`

### Check if Role Exists

**Endpoint**: `GET /role-management/roles/check/ADMIN`

**Response**:
```json
{
  "exists": true,
  "roleName": "ADMIN"
}
```

## Notes

1. The ADMIN role must already exist in the database (it is created by default during migration)
2. You can assign multiple roles to a user during registration:
   ```json
   {
     "email": "admin@example.com",
     "password": "strongpassword",
     "firstName": "Admin",
     "lastName": "User",
     "roles": ["ADMIN", "USER"]
   }
   ```
3. Role names are case-insensitive and will be automatically converted to uppercase
4. Invalid role names will result in an error during registration
5. Users can have multiple roles assigned to them