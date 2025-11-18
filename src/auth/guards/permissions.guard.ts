import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PERMISSIONS_KEY,
  PermissionRequirement,
} from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requirements = this.reflector.getAllAndOverride<
      PermissionRequirement[]
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (!requirements) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roles || user.roles.length === 0) {
      throw new ForbiddenException('No roles assigned to this user');
    }

    // Get all user role IDs from the roles array
    const userRoleIds = await this.getUserRoleIds(user.roles);

    if (userRoleIds.length === 0) {
      throw new ForbiddenException('User roles not found in database');
    }

    for (const req of requirements) {
      console.log(req.page);
      // Validate that the page exists in database
      const page = await this.findPageByIdentifier(req.page);

      if (!page) {
        console.warn(
          `Page '${req.page}' specified in @Permissions decorator does not exist in database`,
        );
        throw new ForbiddenException(`Page ${req.page} not found in database`);
      }

      // Check if any of the user's roles has the required permission for this page
      const hasPermission = await this.checkPermissionForRoles(
        userRoleIds,
        page.id,
        req.action,
      );

      if (!hasPermission) {
        throw new ForbiddenException(
          `User does not have ${req.action} permission for page ${page.pagename}`,
        );
      }
    }

    return true;
  }

  private async getUserRoleIds(roleNames: string[]): Promise<string[]> {
    const roles = await this.prisma.roles.findMany({
      where: {
        role: { in: roleNames as any },
        deletedAt: null,
      },
      select: { id: true },
    });
    return roles.map((role) => role.id);
  }

  private async checkPermissionForRoles(
    roleIds: string[],
    pageId: string,
    action: string,
  ): Promise<boolean> {
    const transaction = await this.prisma.roletransaction.findFirst({
      where: {
        roleid: { in: roleIds },
        pageid: pageId,
        isactive: true,
        isdelete: false,
        [action]: true,
      },
    });

    return !!transaction;
  }

  private async findPageByIdentifier(identifier: string) {
    return await this.prisma.pagemaster.findFirst({
      where: { pagename: { equals: identifier, mode: 'insensitive' } },
    });

    // Check if the identifier looks like a UUID (contains hyphens and is 36 characters)
    // const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

    // if (isUUID) {
    //   return await this.prisma.pagemaster.findFirst({
    //     where: { id: identifier },
    //   });
    // } else {
    //   return await this.prisma.pagemaster.findFirst({
    //     where: { pagename: identifier },
    //   });
    // }
  }
}
