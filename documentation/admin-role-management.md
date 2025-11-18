# Admin Role Management

This document describes the new functionality for admins to assign and remove roles from existing users.

## Overview

The user management system has been extended to allow admins to assign and remove roles from existing users. This functionality is particularly useful for managing administrative access and permissions.

## Endpoints

### Register User as Admin

**Endpoint**: `POST /auth/register`
**Body**: 
``json
{
  "email": "admin@example.com",
  "password": "strongpassword",
  "firstName": "Admin",
  "lastName": "User",
  "roles": ["ADMIN"]
}
```

This allows you to register a new user and assign the ADMIN role during registration. See [Admin User Registration](./admin-user-registration.md) for more details.

### Get All Admin Users

**Endpoint**: `GET /role-management/roles/users/ADMIN?page=1&limit=10`

Retrieves a paginated list of all users with the ADMIN role.

### Assign Role to User (Dedicated Endpoint)

**Endpoint**: `POST /user-management/users/{userId}/assign-role`
**Body**: `{ "roleName": "ADMIN" }`

Assigns a role to an existing user using a dedicated endpoint.

**Request Body**:
```json
{
  "roleName": "ADMIN"
}
```

**Response**:
```json
{
  "userId": "uuid-v4-string",
  "action": "assign_role",
  "result": "success",
  "message": "Role 'ADMIN' assigned to user successfully",
  "timestamp": "2025-01-16T10:30:00.000Z"
}
```

### Remove Role from User (Dedicated Endpoint)

**Endpoint**: `POST /user-management/users/{userId}/remove-role`
**Body**: `{ "roleName": "ADMIN" }`

Removes a role from an existing user using a dedicated endpoint.

**Request Body**:
```json
{
  "roleName": "ADMIN"
}
```

**Response**:
```json
{
  "userId": "uuid-v4-string",
  "action": "remove_role",
  "result": "success",
  "message": "Role 'ADMIN' removed from user successfully",
  "timestamp": "2025-01-16T10:30:00.000Z"
}
```

### Assign/Remove Role (Generic Endpoint)

**Endpoint**: `POST /user-management/users/actions`

This is the existing generic endpoint that can perform multiple actions including role assignment and removal.

**Request Body for Assign Role**:
```json
{
  "userId": "uuid-v4-string",
  "action": "assign_role",
  "roleName": "ADMIN"
}
```

**Request Body for Remove Role**:
```json
{
  "userId": "uuid-v4-string",
  "action": "remove_role",
  "roleName": "ADMIN"
}
```

### Get User by ID

**Endpoint**: `GET /user-management/users/{userId}`

Retrieves detailed information about a specific user by their ID, including all related fields except for sensitive information like password, createdAt, updatedAt, and deletedAt.

**Response**:
```json
{
  "id": "uuid-v4-string",
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "country": "United States",
  "city": "New York",
  "isBlocked": false,
  "isDisabledAccount": false,
  "isVerified": "APPROVED",
  "createdAt": "2025-01-16T10:30:00.000Z",
  "updatedAt": "2025-01-16T15:45:00.000Z",
  "docSubmissionDate": "2025-01-15T10:30:00.000Z",
  "kycPendingDays": 5,
  "roles": ["USER", "CONTENT_MANAGER"],
  "roleCount": 2,
  "accountStatus": "Active",
  "provider": "google",
  "providerId": "123456789",
  "referralCode": "REF123456",
  "dateOfBirth": "1990-01-01",
  "acceptedTerms": true,
  "mfaEnabled": false,
  "idProofBack": "id_proof_back_url",
  "idProofFront": "id_proof_front_url",
  "profilePicture": "profile_picture_url",
  "selfiePicture": "selfie_picture_url",
  "pinCode": "123456",
  "docType": "PASSPORT",
  "rejectionReason": "Document does not meet requirements",
  "disabledAccountAt": "2025-01-16T15:45:00.000Z"
}
```

### Get All Available Roles

**Endpoint**: `GET /user-management/roles`

Retrieves a list of all available roles that can be assigned to users.

**Response**:
```json
[
  {
    "id": "uuid-v4-string",
    "role": "ADMIN"
  },
  {
    "id": "uuid-v4-string",
    "role": "USER"
  },
  {
    "id": "uuid-v4-string",
    "role": "CONTENT_MANAGER"
  }
]
```

## Error Handling

The following error responses may occur:

1. **User Not Found** (404):
   ```json
   {
     "statusCode": 404,
     "message": "User with ID uuid not found",
     "error": "Not Found"
   }
   ```

2. **Role Not Found** (404):
   ```json
   {
     "statusCode": 404,
     "message": "Role 'ADMIN' not found",
     "error": "Not Found"
   }
   ```

3. **User Already Has Role** (409):
   ```json
   {
     "statusCode": 409,
     "message": "User already has role 'ADMIN'",
     "error": "Conflict"
   }
   ```

4. **User Does Not Have Role** (404):
   ```json
   {
     "statusCode": 404,
     "message": "User does not have role 'ADMIN'",
     "error": "Not Found"
   }
   ```

5. **Missing Role Name** (400):
   ```json
   {
     "statusCode": 400,
     "message": "Role name is required for this action",
     "error": "Bad Request"
   }
   ```

## Implementation Details

The functionality is implemented in the following files:

1. `src/user-management/dto/user.dto.ts` - Extended UserManagementResponseDto to include all user fields
2. `src/user-management/services/user-management.service.ts` - Updated mapToUserResponse method to map all user fields
3. `src/user-management/controllers/user-management.controller.ts` - Added dedicated endpoints and updated documentation

The implementation follows the existing patterns in the codebase and integrates with the existing role management system.