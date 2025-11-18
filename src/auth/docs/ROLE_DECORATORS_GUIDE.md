# Dynamic Role-Based Access Control (RBAC) Decorators and Guards Guide

This guide explains how to use the dynamic role-based access control system with decorators and guards that validate against the database at runtime.

## 🔄 Dynamic Role Validation

**Key Feature**: All role checks are validated against the database in real-time. No hardcoded roles!

- ✅ **Database-Driven**: Roles are fetched from the `roles` table
- ✅ **Runtime Validation**: Invalid roles are detected and logged
- ✅ **Future-Proof**: Add new roles to database without code changes
- ✅ **Secure**: Only existing, active roles are accepted
- ✅ **No Static Data**: All role validation is dynamic from database

## Available Decorators and Guards

### 1. @Roles Decorator with RolesGuard
**Purpose**: Dynamic role-based access control validated against database
**Usage**: When you need to restrict access based on user roles that exist in the database

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  
  // 🔄 DYNAMIC: Checks if role exists in database (any role name works)
  @Get('users')
  @Roles('ADMIN')
  getAllUsers() {
    return 'This endpoint requires ADMIN role (validated from database)';
  }

  // 🔄 DYNAMIC: Checks if any specified roles exist in database
  @Get('reports')
  @Roles('ADMIN', 'MODERATOR')
  getReports() {
    return 'This endpoint requires ADMIN or MODERATOR role (both validated from database)';
  }

  // 🆆 CUSTOM: Works with any role name that exists in your database
  @Get('custom-feature')
  @Roles('YOUR_CUSTOM_ROLE_NAME')
  getCustomFeature() {
    return 'This works with any role name that exists in the roles table';
  }

  // Any authenticated user can access (no role restriction)
  @Get('profile')
  getProfile() {
    return 'This endpoint requires authentication but no specific role';
  }
}
```

### 2. @Permissions Decorator with PermissionsGuard
**Purpose**: Fine-grained permission-based access control with database validation
**Usage**: When you need to check specific permissions (view, add, update, delete) for specific pages that exist in the database

```typescript
import { Controller, Get, Post, Put, Delete, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { Permissions } from '../auth/permissions.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  
  // 🔄 DYNAMIC: Validates 'user-management' page exists in pagemaster table
  @Get()
  @Permissions([{ page: 'user-management', action: 'canview' }])
  getAllUsers() {
    return 'View users list (page validated from database)';
  }

  // 🔄 DYNAMIC: Page name is checked against database
  @Post()
  @Permissions([{ page: 'user-management', action: 'canadd' }])
  createUser() {
    return 'Create new user (permission validated from database)';
  }

  // 🔄 DYNAMIC: Can use page UUID or page name
  @Put(':id')
  @Permissions([{ page: 'uuid-or-pagename', action: 'canupdate' }])
  updateUser() {
    return 'Update user (supports UUID or page name lookup)';
  }

  // Multiple permission requirements (user must have ALL permissions)
  @Post('bulk-update')
  @Permissions([
    { page: 'user-management', action: 'canview' },
    { page: 'user-management', action: 'canupdate' }
  ])
  bulkUpdateUsers() {
    return 'Bulk update users (requires both permissions)';
  }
}
```

### 3. Combining Both Guards
You can use both guards together for maximum security:

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { Roles } from '../auth/roles.decorator';
import { Permissions } from '../auth/permissions.decorator';

@Controller('sensitive')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class SensitiveController {
  
  // Must be ADMIN AND have canview permission for admin-panel
  @Get('admin-data')
  @Roles('ADMIN')
  @Permissions([{ page: 'admin-panel', action: 'canview' }])
  getAdminData() {
    return 'Highly sensitive admin data';
  }
}
```

## Global Guard Setup

To apply guards globally, add them to your main module:

```typescript
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // Apply JWT authentication globally
    },
  ],
})
export class AppModule {}
```

## Permission Actions Available

The system supports four types of permissions:
- `canview` - View/read access
- `canadd` - Create/add access  
- `canupdate` - Update/modify access
- `candelete` - Delete/remove access

## Error Responses

When access is denied, the guards throw `ForbiddenException` with descriptive messages:

```json
{
  "statusCode": 403,
  "message": "User does not have ADMIN role",
  "error": "Forbidden"
}
```

```json
{
  "statusCode": 403,
  "message": "User does not have candelete permission for page user-management",
  "error": "Forbidden"
}
```

## Best Practices

1. **Use @Roles for simple role checks**: When you just need to verify user has specific roles
2. **Use @Permissions for fine-grained control**: When you need to check specific permissions on specific pages
3. **Combine guards when needed**: For maximum security on sensitive endpoints
4. **Always use JwtAuthGuard first**: Ensure user is authenticated before checking roles/permissions
5. **Use descriptive page names**: Make permission requirements clear and maintainable

## 🔧 RoleValidationService

Use the `RoleValidationService` to programmatically work with roles:

```typescript
import { Injectable } from '@nestjs/common';
import { RoleValidationService } from '../auth/role-validation.service';

@Injectable()
export class MyService {
  constructor(private roleValidationService: RoleValidationService) {}

  async checkUserAccess() {
    // Get all available roles from database
    const allRoles = await this.roleValidationService.getAllActiveRoles();
    console.log('Available roles:', allRoles); // Dynamic from your database

    // Validate specific roles exist
    const { valid, invalid } = await this.roleValidationService.validateRolesExist(['ADMIN', 'FAKE_ROLE']);
    console.log('Valid roles:', valid); // Only roles that exist in database
    console.log('Invalid roles:', invalid); // Roles not found in database

    // Check if a role exists
    const adminExists = await this.roleValidationService.roleExists('ADMIN');
    console.log('Admin role exists:', adminExists); // true

    // Get detailed role information
    const roleDetails = await this.roleValidationService.getRoleDetails('ADMIN');
    console.log('Role permissions:', roleDetails?.roletransaction);
  }
}
```

## 🔄 Dynamic Benefits

1. **No Code Changes**: Add new roles to database without touching code
2. **Runtime Validation**: Invalid roles are caught and logged
3. **Database Consistency**: Only active, non-deleted roles are considered
4. **Future-Proof**: System adapts to your changing role requirements
5. **Debug Friendly**: Clear error messages when roles don't exist

## The role structure in JWT token remains the same

When a user is authenticated, their JWT token validation returns:

```typescript
{
  userId: "uuid-string",
  email: "user@example.com", 
  firstName: "John",
  lastName: "Doe",
  roles: ["GUEST"] // Dynamic array from database
}
```

The guards use this `roles` array to check access permissions dynamically against the database.