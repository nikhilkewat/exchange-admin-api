# Role Management API Documentation

## Overview
The Role Management API provides comprehensive CRUD operations for managing roles, permissions, and pages in the system. All endpoints are secured with JWT authentication and require appropriate role-based permissions.

## Authentication
All endpoints require:
- **Bearer Token**: JWT token in Authorization header
- **Role Validation**: Dynamic validation against database roles
- **Permission Checks**: Page-specific permission validation

```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### 🔐 Security Requirements
- **Admin Roles**: `ADMIN`, `SUPER_ADMIN` for most write operations
- **Manager Roles**: `USER_MANAGER` for some read operations
- **Page Permissions**: Specific permissions like `canview`, `canadd`, `canupdate`, `candelete`

---

## 1. Role Management

### Base URL: `/role-management/roles`

#### Create Role
```http
POST /role-management/roles
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`  
**Required Permission**: `canadd` on `role-management` page

**Request Body:**
```json
{
  "role": "CONTENT_MANAGER"
}
```

**Response (201):**
```json
{
  "id": "uuid-v4-string",
  "role": "CONTENT_MANAGER",
  "createdAt": "2025-01-16T10:30:00.000Z",
  "updatedAt": null,
  "userCount": 0,
  "permissionCount": 0
}
```

#### Get All Roles
```http
GET /role-management/roles?page=1&limit=10&sortBy=role&sortOrder=asc
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`, `USER_MANAGER`  
**Required Permission**: `canview` on `role-management` page

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid-v4-string",
      "role": "CONTENT_MANAGER",
      "createdAt": "2025-01-16T10:30:00.000Z",
      "updatedAt": null,
      "userCount": 5,
      "permissionCount": 12
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 10,
  "totalPages": 3,
  "hasNext": true,
  "hasPrev": false
}
```

#### Get Role by ID
```http
GET /role-management/roles/:id
```

#### Get Role by Name
```http
GET /role-management/roles/by-name/:roleName
```

#### Update Role
```http
PUT /role-management/roles/:id
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`  
**Required Permission**: `canupdate` on `role-management` page

#### Delete Role
```http
DELETE /role-management/roles/:id
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`  
**Required Permission**: `candelete` on `role-management` page

#### Assign Role to User
```http
POST /role-management/roles/assign
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`, `USER_MANAGER`  
**Required Permission**: `canupdate` on `user-management` page

**Request Body:**
```json
{
  "userId": "uuid-v4-string",
  "roleName": "CONTENT_MANAGER"
}
```

#### Remove Role from User
```http
DELETE /role-management/roles/remove/:userId/:roleName
```

#### Bulk Assign Role
```http
POST /role-management/roles/bulk-assign
```

**Request Body:**
```json
{
  "userIds": ["uuid-1", "uuid-2", "uuid-3"],
  "roleName": "CONTENT_MANAGER"
}
```

#### Get Users with Role
```http
GET /role-management/roles/users/:roleName?page=1&limit=10
```

#### Get Role Statistics
```http
GET /role-management/roles/statistics/overview
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`

#### Check Role Exists
```http
GET /role-management/roles/check/:roleName
```

---

## 2. Role Permissions Management

### Base URL: `/role-management/permissions`

#### Create Role Permission
```http
POST /role-management/permissions
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`  
**Required Permission**: `canadd` on `role-permissions` page

**Request Body:**
```json
{
  "roleId": "uuid-v4-string",
  "pageId": "uuid-v4-string",
  "canView": true,
  "canAdd": true,
  "canUpdate": true,
  "canDelete": false,
  "showInMenu": true,
  "isActive": true
}
```

#### Get Role Permissions
```http
GET /role-management/permissions/role/:roleId?page=1&limit=10
```

#### Get Page Permissions
```http
GET /role-management/permissions/page/:pageId?page=1&limit=10
```

#### Get Permission by ID
```http
GET /role-management/permissions/:permissionId
```

#### Update Permission
```http
PUT /role-management/permissions/:permissionId
```

**Request Body:**
```json
{
  "canView": true,
  "canAdd": false,
  "canUpdate": true,
  "canDelete": false
}
```

#### Delete Permission
```http
DELETE /role-management/permissions/:permissionId
```

#### Bulk Create Permissions
```http
POST /role-management/permissions/bulk
```

**Request Body:**
```json
{
  "roleId": "uuid-v4-string",
  "pageIds": ["uuid-1", "uuid-2"],
  "permissions": {
    "canView": true,
    "canAdd": true,
    "canUpdate": false,
    "canDelete": false,
    "showInMenu": true,
    "isActive": true
  }
}
```

#### Copy Permissions
```http
POST /role-management/permissions/copy
```

**Request Body:**
```json
{
  "sourceRoleId": "uuid-source",
  "targetRoleId": "uuid-target",
  "overwrite": false
}
```

#### Get Permission Summary
```http
GET /role-management/permissions/summary/:roleId
```

#### Get Permission Statistics
```http
GET /role-management/permissions/statistics/overview
```

---

## 3. Page Management

### Base URL: `/role-management/pages`

#### Create Page
```http
POST /role-management/pages
```

**Required Role**: `ADMIN`, `SUPER_ADMIN`  
**Required Permission**: `canadd` on `page-management` page

**Request Body:**
```json
{
  "pageName": "User Management",
  "parentId": 1
}
```

#### Get All Pages
```http
GET /role-management/pages?page=1&limit=10
```

#### Get Page Hierarchy
```http
GET /role-management/pages/hierarchy
```

#### Get Root Pages
```http
GET /role-management/pages/root
```

#### Search Pages
```http
GET /role-management/pages/search?q=user&page=1&limit=10
```

#### Get Pages by Parent
```http
GET /role-management/pages/parent/:parentId
```

#### Get Page by ID
```http
GET /role-management/pages/:id
```

#### Update Page
```http
PUT /role-management/pages/:id
```

#### Delete Page
```http
DELETE /role-management/pages/:id
```

#### Get Page Permission Stats
```http
GET /role-management/pages/:id/permissions-stats
```

#### Get Page Statistics
```http
GET /role-management/pages/statistics/overview
```

---

## Error Responses

### Common Error Codes

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient privileges. Admin role required for role management operations.",
  "error": "Forbidden"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Role with ID uuid not found",
  "error": "Not Found"
}
```

#### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Role 'CONTENT_MANAGER' already exists",
  "error": "Conflict"
}
```

---

## Security Features

### 🔒 Dynamic Role Validation
- All roles are validated against the database in real-time
- No hardcoded role definitions
- Supports custom role creation

### 🛡️ Layered Security
- JWT Authentication (AuthGuard)
- Role-based Access Control (RolesGuard)
- Permission-based Access Control (PermissionsGuard)
- Admin-specific Guard (RoleAdminGuard)

### 🔐 Access Control Matrix

| Operation | Required Role | Required Permission | Page |
|-----------|---------------|-------------------|------|
| Create Role | ADMIN, SUPER_ADMIN | canadd | role-management |
| View Roles | ADMIN, SUPER_ADMIN, USER_MANAGER | canview | role-management |
| Update Role | ADMIN, SUPER_ADMIN | canupdate | role-management |
| Delete Role | ADMIN, SUPER_ADMIN | candelete | role-management |
| Assign Role | ADMIN, SUPER_ADMIN, USER_MANAGER | canupdate | user-management |
| Create Permission | ADMIN, SUPER_ADMIN | canadd | role-permissions |
| Create Page | ADMIN, SUPER_ADMIN | canadd | page-management |

---

## Rate Limiting
- Standard API rate limiting applies
- No special rate limits for role management endpoints
- Bulk operations are optimized for performance

## Pagination
- Default page size: 10
- Maximum page size: 100
- Supports sorting by any field
- Includes metadata: total, totalPages, hasNext, hasPrev

## Best Practices

1. **Always validate roles dynamically** - Use role existence checks
2. **Use bulk operations** for multiple assignments
3. **Implement proper error handling** for all scenarios
4. **Monitor permission changes** for security auditing
5. **Use hierarchical pages** for better organization
6. **Regular permission audits** to ensure security compliance

---

## Swagger Documentation
Access the interactive API documentation at:
```
http://localhost:8000/docs
```

The Swagger UI provides:
- Interactive API testing
- Request/response examples
- Authentication testing
- Schema documentation
- Error response examples