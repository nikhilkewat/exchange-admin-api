# Auth Module Folder Structure Guide

This document describes the optimized folder structure for the Auth module, following NestJS best practices and standards for better readability and maintainability.

## Folder Structure Overview

```
src/auth/
├── auth.module.ts           # Main module configuration
├── index.ts                 # Barrel exports for external modules
│
├── controllers/             # HTTP controllers
│   ├── auth.controller.ts           # Authentication endpoints
│   └── google-auth.controller.ts    # Google OAuth endpoints
│
├── services/                # Business logic services
│   ├── auth.service.ts              # Core authentication logic
│   ├── users.service.ts             # User management operations
│   ├── roles.service.ts             # Role management operations
│   ├── role-validation.service.ts   # Dynamic role validation
│   └── dynamic-role-manager.service.ts # Dynamic role management
│
├── guards/                  # Route protection
│   ├── roles.guard.ts               # Role-based access control
│   └── permissions.guard.ts         # Permission-based access control
│
├── decorators/              # Custom decorators
│   ├── roles.decorator.ts           # @Roles decorator
│   └── permissions.decorator.ts     # @Permissions decorator
│
├── strategies/              # Passport authentication strategies
│   ├── jwt.strategy.ts              # JWT token validation
│   └── google.strategy.ts           # Google OAuth strategy
│
├── middleware/              # Custom middleware
│   └── jwt-verification.middleware.ts # JWT token verification
│
├── dto/                     # Data Transfer Objects
│   └── auth.dto.ts                  # Authentication DTOs
│
└── docs/                    # Documentation
    ├── DYNAMIC_ROLES_SUMMARY.md      # Dynamic roles implementation guide
    ├── ROLE_DECORATORS_GUIDE.md      # Role decorators usage guide
    └── FOLDER_STRUCTURE_GUIDE.md     # This file
```

## Benefits of This Structure

### 1. **Separation of Concerns**
- Each folder has a specific responsibility
- Controllers handle HTTP requests/responses
- Services contain business logic
- Guards handle authorization
- Decorators provide metadata

### 2. **Scalability**
- Easy to add new controllers, services, or guards
- Clear organization makes it simple to locate files
- Modular structure supports feature growth

### 3. **Maintainability**
- Related files are grouped together
- Import paths are consistent and predictable
- Easier code reviews and debugging

### 4. **NestJS Best Practices**
- Follows official NestJS folder structure recommendations
- Consistent with enterprise-level applications
- Makes onboarding new developers easier

## Import Path Conventions

### Within Auth Module
- Controllers import from services: `'../services/auth.service'`
- Guards import from services: `'../services/role-validation.service'`
- Services import from other services: `'./users.service'`
- All imports from decorators: `'../decorators/roles.decorator'`

### From Other Modules
- Use the barrel export: `import { AuthService } from './auth'`
- Specific imports: `import { AuthService } from './auth/services/auth.service'`

## Key Features Implemented

### Dynamic Role System
- **Complete database-driven roles** - No hardcoded role enums
- **Real-time validation** - Roles checked against database on each request
- **Flexible role assignment** - Supports multiple roles per user
- **Auto-assignment** - Default "GUEST" role for new users

### Enhanced Security
- **Refresh token implementation** - Secure token rotation
- **Comprehensive guards** - Role and permission-based access control
- **Token verification middleware** - Consistent JWT validation
- **Google OAuth integration** - Seamless third-party authentication

### Developer Experience
- **Comprehensive documentation** - Clear guides and examples
- **Type safety** - Full TypeScript support with proper DTOs
- **Swagger integration** - Auto-generated API documentation
- **Error handling** - Consistent error responses

## Migration Notes

All import paths have been updated to reflect the new folder structure. The application compiles successfully and maintains full backward compatibility with existing functionality.

## Future Enhancements

The modular structure supports easy addition of:
- New authentication providers (Facebook, Twitter, etc.)
- Additional permission types
- Custom validation rules
- Audit logging middleware
- Rate limiting guards

---

*Last updated: September 16, 2025*
*Structure optimized for NestJS best practices and enterprise standards*