// Role-based access control exports (100% dynamic)
export { Roles } from './decorators/roles.decorator';
export { RolesGuard } from './guards/roles.guard';
export { Permissions } from './decorators/permissions.decorator';
export type {
  PermissionRequirement,
  PermissionAction,
} from './decorators/permissions.decorator';
export { PermissionsGuard } from './guards/permissions.guard';
export { RoleValidationService } from './services/role-validation.service';
export { DynamicRoleManagerService } from './services/dynamic-role-manager.service';

// Authentication exports
export { AuthService } from './services/auth.service';
export { RolesService } from './services/roles.service';
export { JwtStrategy } from './strategies/jwt.strategy';
export { GoogleStrategy } from './strategies/google.strategy';

// DTOs
export * from './dto/auth.dto';
