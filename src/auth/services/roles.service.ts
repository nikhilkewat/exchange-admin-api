import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async getUserRoles(userId: string): Promise<string[]> {
    const userRoles = await this.prisma.userRoleMapping.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      include: {
        Roles: true,
      },
    });

    return userRoles.map((urm) => urm.Roles.role);
  }

  async getUserRolesWithDetails(userId: string) {
    const userRoles = await this.prisma.userRoleMapping.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      include: {
        Roles: true,
      },
    });

    return userRoles.map((urm) => ({
      id: urm.Roles.id,
      role: urm.Roles.role,
      assignedAt: urm.createdAt,
    }));
  }

  async assignRole(userId: string, roleName: string): Promise<void> {
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName as any,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    // Check if user already has this role
    const existingMapping = await this.prisma.userRoleMapping.findFirst({
      where: {
        userId,
        roleId: role.id,
        deletedAt: null,
      },
    });

    if (existingMapping) {
      throw new Error(`User already has role ${roleName}`);
    }

    await this.prisma.userRoleMapping.create({
      data: {
        id: crypto.randomUUID(),
        userId,
        roleId: role.id,
      },
    });
  }

  async removeRole(userId: string, roleName: string): Promise<void> {
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName as any,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    await this.prisma.userRoleMapping.updateMany({
      where: {
        userId,
        roleId: role.id,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async hasRole(userId: string, roleName: string): Promise<boolean> {
    const count = await this.prisma.userRoleMapping.count({
      where: {
        userId,
        deletedAt: null,
        Roles: {
          role: roleName as any,
          deletedAt: null,
        },
      },
    });

    return count > 0;
  }

  async hasAnyRole(userId: string, roleNames: string[]): Promise<boolean> {
    const count = await this.prisma.userRoleMapping.count({
      where: {
        userId,
        deletedAt: null,
        Roles: {
          role: { in: roleNames as any },
          deletedAt: null,
        },
      },
    });

    return count > 0;
  }

  async roleExists(roleName: string): Promise<boolean> {
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName as any,
        deletedAt: null,
      },
    });
    return !!role;
  }

  async getAllRoles(): Promise<
    { id: string; role: string; createdAt: Date }[]
  > {
    const roles = await this.prisma.roles.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        role: true,
        createdAt: true,
      },
      orderBy: { role: 'asc' },
    });

    return roles;
  }

  async createRole(roleName: string): Promise<void> {
    // Validate role name
    if (!roleName || roleName.trim().length === 0) {
      throw new Error('Role name cannot be empty');
    }

    const normalizedRoleName = roleName.trim().toUpperCase();

    // Check if role already exists
    const existingRole = await this.prisma.roles.findFirst({
      where: {
        role: normalizedRoleName as any,
        deletedAt: null,
      },
    });

    if (existingRole) {
      throw new Error(`Role '${normalizedRoleName}' already exists`);
    }

    // Create new role
    await this.prisma.roles.create({
      data: {
        id: crypto.randomUUID(),
        role: normalizedRoleName as any,
      },
    });
  }

  async getUsersWithRole(roleName: string) {
    const usersWithRole = await this.prisma.userRoleMapping.findMany({
      where: {
        deletedAt: null,
        Roles: {
          role: roleName as any,
          deletedAt: null,
        },
      },
      include: {
        Users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            createdAt: true,
          },
        },
      },
    });

    return usersWithRole.map((urm) => ({
      id: urm.Users.id,
      email: urm.Users.email,
      firstName: urm.Users.firstName,
      lastName: urm.Users.lastName,
      createdAt: urm.Users.createdAt,
      roleAssignedAt: urm.createdAt,
    }));
  }

  async getRolePermissions(userId: string) {
    // Get user roles and their permissions from role transactions
    const userRoles = await this.prisma.userRoleMapping.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      include: {
        Roles: {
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
        },
      },
    });

    const permissions: Array<{
      role: string;
      page: string;
      canView: boolean | null;
      canAdd: boolean | null;
      canUpdate: boolean | null;
      canDelete: boolean | null;
      showInMenu: boolean | null;
    }> = [];
    for (const userRole of userRoles) {
      for (const roleTransaction of userRole.Roles.roletransaction) {
        permissions.push({
          role: userRole.Roles.role,
          page: roleTransaction.pagemaster?.pagename || 'Unknown',
          canView: roleTransaction.canview,
          canAdd: roleTransaction.canadd,
          canUpdate: roleTransaction.canupdate,
          canDelete: roleTransaction.candelete,
          showInMenu: roleTransaction.showinmenu,
        });
      }
    }

    return permissions;
  }
}
