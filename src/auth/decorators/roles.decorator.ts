import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Decorator to specify required roles for accessing an endpoint
 * Roles are validated against the database at runtime
 * @param roles Array of role names that are allowed to access the endpoint
 * @example @Roles('ADMIN', 'USER') // Checks if these roles exist in database
 * @example @Roles('CUSTOM_ROLE') // Works with any role name from database
 */
export const Roles = (...roles: string[]) => {
  if (roles.length === 0) {
    throw new Error('At least one role must be specified for @Roles decorator');
  }
  return SetMetadata(ROLES_KEY, roles);
};
