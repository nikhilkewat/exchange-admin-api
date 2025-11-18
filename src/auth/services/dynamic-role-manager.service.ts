import { Injectable } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RoleValidationService } from './role-validation.service';

@Injectable()
export class DynamicRoleManagerService {
  constructor(
    private rolesService: RolesService,
    private roleValidationService: RoleValidationService,
  ) {}

  /**
   * Get all available roles from database (no hardcoded values)
   */
  async getAvailableRoles(): Promise<string[]> {
    return await this.roleValidationService.getAllActiveRoles();
  }

  /**
   * Create a new role dynamically
   */
  async createRole(roleName: string): Promise<void> {
    if (!roleName || roleName.trim().length === 0) {
      throw new Error('Role name cannot be empty');
    }

    const normalizedRoleName = roleName.trim().toUpperCase();
    const exists =
      await this.roleValidationService.roleExists(normalizedRoleName);

    if (exists) {
      throw new Error(`Role '${normalizedRoleName}' already exists`);
    }

    return await this.rolesService.createRole(normalizedRoleName);
  }

  /**
   * Assign role to user (validates role exists)
   */
  async assignRoleToUser(userId: string, roleName: string): Promise<void> {
    const exists = await this.roleValidationService.roleExists(roleName);
    if (!exists) {
      throw new Error(`Role '${roleName}' does not exist in database`);
    }

    return await this.rolesService.assignRole(userId, roleName);
  }

  /**
   * Remove role from user (validates role exists)
   */
  async removeRoleFromUser(userId: string, roleName: string): Promise<void> {
    const exists = await this.roleValidationService.roleExists(roleName);
    if (!exists) {
      throw new Error(`Role '${roleName}' does not exist in database`);
    }

    return await this.rolesService.removeRole(userId, roleName);
  }

  /**
   * Get users by role (validates role exists)
   */
  async getUsersByRole(roleName: string) {
    const exists = await this.roleValidationService.roleExists(roleName);
    if (!exists) {
      throw new Error(`Role '${roleName}' does not exist in database`);
    }

    return await this.rolesService.getUsersWithRole(roleName);
  }

  /**
   * Validate and sanitize role names before use
   */
  async validateRoleNames(roleNames: string[]): Promise<{
    valid: string[];
    invalid: string[];
  }> {
    return await this.roleValidationService.validateRolesExist(roleNames);
  }

  /**
   * Get role usage statistics
   */
  async getRoleStatistics() {
    return await this.roleValidationService.getRolesWithPermissionCounts();
  }

  /**
   * Ensure user has at least one role (assign default if none)
   */
  async ensureUserHasRole(
    userId: string,
    defaultRole = 'GUEST',
  ): Promise<string[]> {
    let userRoles = await this.rolesService.getUserRoles(userId);

    if (userRoles.length === 0) {
      const defaultRoleExists =
        await this.roleValidationService.roleExists(defaultRole);
      if (defaultRoleExists) {
        await this.rolesService.assignRole(userId, defaultRole);
        userRoles = [defaultRole];
      } else {
        console.warn(`Default role '${defaultRole}' not found in database`);
      }
    }

    return userRoles;
  }
}
