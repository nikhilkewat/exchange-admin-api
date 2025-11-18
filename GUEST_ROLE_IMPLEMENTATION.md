# Guest Role Implementation Guide (Free Text Version)

## Overview

This implementation adds a default "Guest" role to all users in the system using free text roles instead of enum constraints. This approach provides maximum flexibility for role management, allowing custom roles to be created without database schema changes.

## Database Changes

### 1. Role Storage Approach
- **Storage Method**: Free text in `Roles.role` field (VARCHAR)
- **No Enum Constraints**: Roles can be any string value
- **Flexibility**: Custom roles can be added without schema changes
- **Standard Roles**: GUEST, USER, ADMIN, SUPPORT, MODERATOR, PREMIUM_USER

### 2. Standard Role Records
The following standard roles will be created in the `Roles` table:
- **GUEST**: Default role for new users
- **USER**: Verified users with full functionality
- **ADMIN**: Full system administrators
- **SUPPORT**: Support staff with user management capabilities
- **MODERATOR**: Content moderation capabilities
- **PREMIUM_USER**: Premium subscription users

### 3. Custom Role Support
- **Dynamic Creation**: New roles can be added via API or direct database insert
- **No Schema Changes**: Adding new roles doesn't require migrations
- **Flexible Naming**: Role names can be descriptive (e.g., "VIP_TRADER", "COMPLIANCE_OFFICER")

### 4. Automatic Role Assignment
- **New Users**: Automatically assigned Guest role via database trigger
- **Existing Users**: Bulk assignment via migration script
- **Role Mapping**: Uses existing `UserRoleMapping` table

## Step-by-Step Implementation

### 1. Execute SQL Migration
Run the SQL migration file on your PostgreSQL database:

```sql
-- No enum changes needed - role field is already VARCHAR
-- Insert standard roles
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES 
    (uuid_generate_v4(), 'GUEST', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'USER', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'ADMIN', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'SUPPORT', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'MODERATOR', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'PREMIUM_USER', CURRENT_TIMESTAMP, NULL, NULL)
ON CONFLICT DO NOTHING;

-- Create automatic assignment function and trigger
-- (See full SQL in the migration file)
```

### 2. Sync Prisma Schema
After running the SQL migration:

```bash
npx prisma db pull
npx prisma generate
```

### 3. Update Application Code
The Prisma schema will show the role field as a String:

```prisma
model Roles {
  id              String            @id @default(dbgenerated("uuid_generate_v4()"))
  role            String            // Free text - can be any role name
  createdAt       DateTime          @default(now())
  updatedAt       DateTime?
  deletedAt       DateTime?
  UserRoleMapping UserRoleMapping[]
  roletransaction roletransaction[]
}
```

## Application Integration

### 1. Update Authentication Service
Enhance the user registration/login to work with the new role system:

```typescript
// src/auth/auth.service.ts
async register(registerDto: RegisterDto) {
  // User creation code...
  
  // Get user with roles after creation
  const fullUser = await this.prisma.users.findUnique({
    where: { email: registerDto.email },
    include: {
      UserRoleMapping: {
        where: { deletedAt: null },
        include: {
          Roles: true
        }
      }
    }
  });

  // Return user with role information
  return {
    ...tokens,
    user: {
      ...fullUser,
      roles: fullUser.UserRoleMapping.map(urm => urm.Roles.role)
    }
  };
}
```

### 2. Update Response DTOs
Enhance user response DTOs to include role information:

```typescript
// src/auth/dto/auth.dto.ts
export class UserResponseDto {
  @ApiProperty({ example: 'uuid-v4-string' })
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'John' })
  firstName?: string;

  @ApiProperty({ example: 'Doe' })
  lastName?: string;

  @ApiProperty({ 
    example: ['GUEST'], 
    description: 'User roles - can be any custom role names',
    isArray: true
  })
  roles?: string[];

  @ApiProperty({ example: 'NOTREADY' })
  isVerified?: string;

  @ApiProperty({ example: '2025-01-16T10:30:00.000Z' })
  createdAt?: Date;
}
```

### 3. Create Role Service
Create a dedicated service for role management:

```typescript
// src/auth/roles.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async getUserRoles(userId: string): Promise<string[]> {
    const userRoles = await this.prisma.userRoleMapping.findMany({
      where: { 
        userId,
        deletedAt: null 
      },
      include: {
        Roles: true
      }
    });

    return userRoles.map(urm => urm.Roles.role);
  }

  async assignRole(userId: string, roleName: string): Promise<void> {
    const role = await this.prisma.roles.findFirst({
      where: { role: roleName }
    });

    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    await this.prisma.userRoleMapping.create({
      data: {
        userId,
        roleId: role.id,
      }
    });
  }

  async removeRole(userId: string, roleName: string): Promise<void> {
    const role = await this.prisma.roles.findFirst({
      where: { role: roleName }
    });

    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    await this.prisma.userRoleMapping.updateMany({
      where: {
        userId,
        roleId: role.id,
        deletedAt: null
      },
      data: {
        deletedAt: new Date()
      }
    });
  }

  async hasRole(userId: string, roleName: string): Promise<boolean> {
    const count = await this.prisma.userRoleMapping.count({
      where: {
        userId,
        deletedAt: null,
        Roles: {
          role: roleName
        }
      }
    });

    return count > 0;
  }

  async createCustomRole(roleName: string): Promise<void> {
    // Validate role name
    if (!roleName || roleName.trim().length === 0) {
      throw new Error('Role name cannot be empty');
    }

    // Check if role already exists
    const existingRole = await this.prisma.roles.findFirst({
      where: { role: roleName.trim().toUpperCase() }
    });

    if (existingRole) {
      throw new Error(`Role '${roleName}' already exists`);
    }

    // Create new role
    await this.prisma.roles.create({
      data: {
        role: roleName.trim().toUpperCase(),
      }
    });
  }

  async getAllRoles(): Promise<string[]> {
    const roles = await this.prisma.roles.findMany({
      where: { deletedAt: null },
      select: { role: true },
      orderBy: { role: 'asc' }
    });

    return roles.map(r => r.role);
  }
}
```

### 4. Update Permission Guards
Enhance existing permission guards to work with the new role system:

```typescript
// src/auth/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesService } from './roles.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private rolesService: RolesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // No roles required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    const userRoles = await this.rolesService.getUserRoles(user.userId);

    // Check if user has any of the required roles
    return requiredRoles.some(role => userRoles.includes(role));
  }
}

// Decorator for setting required roles
import { SetMetadata } from '@nestjs/common';
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

### 5. Update Controllers with Role Protection
Use the new role system in controllers:

```typescript
// src/auth/auth.controller.ts
import { Roles } from './roles.guard';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from './roles.guard';

@Controller('auth')
export class AuthController {
  // ... existing methods ...

  @Get('admin/users')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ 
    summary: 'Get all users (Admin only)',
    description: 'Retrieve list of all users - requires ADMIN role'
  })
  async getAllUsers() {
    // Admin-only functionality
  }

  @Post('user/upgrade')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'SUPPORT')
  @ApiOperation({ 
    summary: 'Upgrade user role',
    description: 'Upgrade user from GUEST to USER - requires ADMIN or SUPPORT role'
  })
  async upgradeUserRole(@Body() upgradeDto: UpgradeUserDto) {
    // Role upgrade functionality
  }
}
```

## Role Hierarchy and Permissions

### Standard Role Assignments
1. **New Users**: Automatically assigned `GUEST` role
2. **Email Verified Users**: Can be upgraded to `USER` role
3. **Support Staff**: Assigned `SUPPORT` role manually
4. **Administrators**: Assigned `ADMIN` role manually
5. **Premium Users**: Assigned `PREMIUM_USER` role
6. **Moderators**: Assigned `MODERATOR` role

### Custom Role Examples
- **VIP_TRADER**: High-volume traders with special privileges
- **COMPLIANCE_OFFICER**: Compliance and audit access
- **API_USER**: External API access roles
- **BETA_TESTER**: Access to beta features
- **REGIONAL_MANAGER**: Regional management access

### Permission Levels
- **GUEST**: Basic read-only access, can view public information
- **USER**: Full user functionality, trading, deposits, withdrawals
- **PREMIUM_USER**: Enhanced features, priority support, lower fees
- **MODERATOR**: Content moderation, user management (limited)
- **SUPPORT**: User assistance, ticket management, account support
- **ADMIN**: Full system access, user management, system configuration
- **Custom Roles**: Application-specific permissions as needed

### Role Upgrade Workflow
```typescript
// Example role upgrade service method
async upgradeUserToVerified(userId: string): Promise<void> {
  // Remove GUEST role
  await this.rolesService.removeRole(userId, 'GUEST');
  
  // Add USER role
  await this.rolesService.assignRole(userId, 'USER');
}
```

## API Response Updates

### Enhanced User Responses
All authentication endpoints will now return role information:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6...",
  "expires_at": "2025-01-16T11:45:00.000Z",
  "user": {
    "id": "uuid-v4-string",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["GUEST"],
    "isVerified": "NOTREADY",
    "createdAt": "2025-01-16T10:30:00.000Z"
  }
}
```

## Database Triggers and Automation

### Automatic Role Assignment
- **Trigger Function**: `assign_guest_role_to_new_user()`
- **Trigger**: `assign_guest_role_trigger`
- **Action**: Automatically assigns Guest role to new users

### Bulk Assignment for Existing Users
The migration includes a query to assign Guest role to all existing users who don't currently have any roles.

## Testing the Implementation

### 1. Verify Role Creation
```sql
-- Check if Guest role was created
SELECT * FROM "Roles" WHERE role = 'GUEST';

-- Check role assignments
SELECT u.email, r.role 
FROM "Users" u
JOIN "UserRoleMapping" urm ON u.id = urm."userId"
JOIN "Roles" r ON urm."roleId" = r.id
WHERE urm."deletedAt" IS NULL;
```

### 2. Test Automatic Assignment
```bash
# Register a new user and verify Guest role assignment
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "password123",
    "firstName": "New",
    "lastName": "User"
  }'
```

### 3. Test Role-Based Access
```bash
# Test admin-only endpoint with Guest user (should fail)
curl -X GET http://localhost:3000/auth/admin/users \
  -H "Authorization: Bearer GUEST_USER_TOKEN"

# Expected response: 403 Forbidden
```

## Rollback Instructions

If you need to rollback this implementation:

```sql
-- Remove trigger and function
DROP TRIGGER IF EXISTS assign_guest_role_trigger ON "Users";
DROP FUNCTION IF EXISTS assign_guest_role_to_new_user();

-- Remove Guest role assignments
DELETE FROM "UserRoleMapping" 
WHERE "roleId" IN (
  SELECT id FROM "Roles" WHERE role = 'GUEST'
);

-- Remove Guest role
DELETE FROM "Roles" WHERE role = 'GUEST';

-- Note: Cannot remove enum value without recreating the enum
-- This would require a more complex migration
```

## Environment Configuration

No additional environment variables are required for this implementation. The role system uses the existing database configuration.

## Benefits

1. **Security**: Default minimal permissions for new users
2. **Scalability**: Easy to add new roles and permissions
3. **Automation**: Automatic role assignment reduces manual work
4. **Flexibility**: Supports multiple roles per user
5. **Auditability**: Soft delete support for role changes

The Guest role system provides a solid foundation for role-based access control while maintaining the existing authentication flow and database structure.