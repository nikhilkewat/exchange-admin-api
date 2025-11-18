import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleValidationService } from '../services/role-validation.service';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private roleValidationService: RoleValidationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roles || user.roles.length === 0) {
      throw new ForbiddenException('No roles assigned to this user');
    }

    // Validate that the required roles exist in the database
    const { valid: validRoles, invalid: invalidRoles } =
      await this.roleValidationService.validateRolesExist(requiredRoles);

    if (invalidRoles.length > 0) {
      console.warn(
        `Invalid roles specified in @Roles decorator: ${invalidRoles.join(', ')}`,
      );
    }

    if (validRoles.length === 0) {
      throw new ForbiddenException(
        `None of the required roles exist in the database: ${requiredRoles.join(', ')}`,
      );
    }

    // Check if user has any of the valid required roles
    const hasValidRole = validRoles.some((role) => user.roles.includes(role));

    if (!hasValidRole) {
      throw new ForbiddenException(
        `User does not have any of the required roles: ${validRoles.join(', ')}`,
      );
    }

    return true;
  }
}
