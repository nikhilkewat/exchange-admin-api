import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RoleValidationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all active roles from database
   */
  async getAllActiveRoles(): Promise<string[]> {
    const roles = await this.prisma.roles.findMany({
      where: { deletedAt: null },
      select: { role: true },
      orderBy: { role: 'asc' },
    });
    return roles.map((role) => role.role);
  }

  /**
   * Validate if role names exist in database
   */
  async validateRolesExist(roleNames: string[]): Promise<{
    valid: string[];
    invalid: string[];
  }> {
    const existingRoles = await this.prisma.roles.findMany({
      where: {
        role: { in: roleNames as any },
        deletedAt: null,
      },
      select: { role: true },
    });

    const validRoles = existingRoles.map((role) => role.role);
    const invalidRoles = roleNames.filter((role) => !validRoles.includes(role));

    return {
      valid: validRoles,
      invalid: invalidRoles,
    };
  }

  /**
   * Check if a specific role exists in database
   */
  async roleExists(roleName: string): Promise<boolean> {
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName as any,
        deletedAt: null,
      },
    });
    return !!role;
  }

  /**
   * Get role details by name
   */
  async getRoleDetails(roleName: string) {
    return await this.prisma.roles.findFirst({
      where: {
        role: roleName as any,
        deletedAt: null,
      },
      include: {
        roletransaction: {
          where: {
            isactive: true,
            isdelete: false,
          },
          include: {
            pagemaster: true,
          },
        },
      },
    });
  }

  /**
   * Get all roles with their permission counts
   */
  async getRolesWithPermissionCounts() {
    const roles = await this.prisma.roles.findMany({
      where: { deletedAt: null },
      include: {
        _count: {
          select: {
            roletransaction: {
              where: {
                isactive: true,
                isdelete: false,
              },
            },
            UserRoleMapping: {
              where: {
                deletedAt: null,
              },
            },
          },
        },
      },
      orderBy: { role: 'asc' },
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.role,
      createdAt: role.createdAt,
      permissionCount: role._count.roletransaction,
      userCount: role._count.UserRoleMapping,
    }));
  }
}
