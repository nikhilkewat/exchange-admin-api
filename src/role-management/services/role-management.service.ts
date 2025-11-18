import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as crypto from 'crypto';
import {
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponseDto,
  AssignRoleDto,
  BulkAssignRoleDto,
  UserRoleResponseDto,
  PaginationDto,
  PaginatedResponseDto,
} from '../dto/role.dto';

@Injectable()
export class RoleManagementService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new role
   */
  async createRole(createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    const normalizedRoleName = createRoleDto.role.trim().toUpperCase();

    // Check if role already exists
    const existingRole = await this.prisma.roles.findFirst({
      where: {
        role: normalizedRoleName,
        deletedAt: null,
      },
    });

    if (existingRole) {
      throw new ConflictException(
        `Role '${normalizedRoleName}' already exists`,
      );
    }

    const newRole = await this.prisma.roles.create({
      data: {
        id: crypto.randomUUID(),
        role: normalizedRoleName,
      },
    });

    return this.mapToRoleResponse(newRole);
  }

  /**
   * Get all roles with pagination and filtering
   */
  async getAllRoles(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RoleResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = paginationDto;
    const skip = (page - 1) * limit;

    // Validate sortBy field for roles table
    const validSortFields = [
      'id',
      'role',
      'createdAt',
      'updatedAt',
      'deletedAt',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const [roles, total] = await Promise.all([
      this.prisma.roles.findMany({
        where: { deletedAt: null },
        include: {
          _count: {
            select: {
              UserRoleMapping: {
                where: { deletedAt: null },
              },
              roletransaction: {
                where: {
                  isactive: true,
                  isdelete: false,
                },
              },
            },
          },
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.roles.count({
        where: { deletedAt: null },
      }),
    ]);

    const mappedRoles = roles.map((role) => ({
      ...this.mapToRoleResponse(role),
      userCount: role._count.UserRoleMapping,
      permissionCount: role._count.roletransaction,
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      data: mappedRoles,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get role by ID
   */
  async getRoleById(id: string): Promise<RoleResponseDto> {
    const role = await this.prisma.roles.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            UserRoleMapping: {
              where: { deletedAt: null },
            },
            roletransaction: {
              where: {
                isactive: true,
                isdelete: false,
              },
            },
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return {
      ...this.mapToRoleResponse(role),
      userCount: role._count.UserRoleMapping,
      permissionCount: role._count.roletransaction,
    };
  }

  /**
   * Get role by name
   */
  async getRoleByName(roleName: string): Promise<RoleResponseDto> {
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName.toUpperCase(),
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            UserRoleMapping: {
              where: { deletedAt: null },
            },
            roletransaction: {
              where: {
                isactive: true,
                isdelete: false,
              },
            },
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException(`Role '${roleName}' not found`);
    }

    return {
      ...this.mapToRoleResponse(role),
      userCount: role._count.UserRoleMapping,
      permissionCount: role._count.roletransaction,
    };
  }

  /**
   * Update role
   */
  async updateRole(
    id: string,
    updateRoleDto: UpdateRoleDto,
  ): Promise<RoleResponseDto> {
    const existingRole = await this.prisma.roles.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!existingRole) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    if (updateRoleDto.role) {
      const normalizedRoleName = updateRoleDto.role.trim().toUpperCase();

      // Check if new role name already exists
      const conflictingRole = await this.prisma.roles.findFirst({
        where: {
          role: normalizedRoleName,
          deletedAt: null,
          id: { not: id }, // Exclude current role
        },
      });

      if (conflictingRole) {
        throw new ConflictException(
          `Role '${normalizedRoleName}' already exists`,
        );
      }

      updateRoleDto.role = normalizedRoleName;
    }

    const updatedRole = await this.prisma.roles.update({
      where: { id },
      data: {
        ...updateRoleDto,
        updatedAt: new Date(),
      },
    });

    return this.mapToRoleResponse(updatedRole);
  }

  /**
   * Delete role (soft delete)
   */
  async deleteRole(id: string): Promise<{ message: string }> {
    const existingRole = await this.prisma.roles.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!existingRole) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    // Check if role is assigned to any users
    const assignedUsers = await this.prisma.userRoleMapping.count({
      where: {
        roleId: id,
        deletedAt: null,
      },
    });

    if (assignedUsers > 0) {
      throw new BadRequestException(
        `Cannot delete role '${existingRole.role}' as it is assigned to ${assignedUsers} user(s). Please remove all assignments first.`,
      );
    }

    // Soft delete the role and its permissions
    await Promise.all([
      this.prisma.roles.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
      this.prisma.roletransaction.updateMany({
        where: { roleid: id },
        data: { isdelete: true },
      }),
    ]);

    return { message: `Role '${existingRole.role}' deleted successfully` };
  }

  /**
   * Assign role to user
   */
  async assignRole(assignRoleDto: AssignRoleDto): Promise<{ message: string }> {
    const { userId, roleName } = assignRoleDto;

    // Check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Check if role exists
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName.toUpperCase(),
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role '${roleName}' not found`);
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
      throw new ConflictException(`User already has role '${roleName}'`);
    }

    await this.prisma.userRoleMapping.create({
      data: {
        id: crypto.randomUUID(),
        userId,
        roleId: role.id,
      },
    });

    return { message: `Role '${roleName}' assigned to user successfully` };
  }

  /**
   * Remove role from user
   */
  async removeRole(
    userId: string,
    roleName: string,
  ): Promise<{ message: string }> {
    // Check if role exists
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName.toUpperCase(),
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role '${roleName}' not found`);
    }

    // Check if user has this role
    const existingMapping = await this.prisma.userRoleMapping.findFirst({
      where: {
        userId,
        roleId: role.id,
        deletedAt: null,
      },
    });

    if (!existingMapping) {
      throw new NotFoundException(`User does not have role '${roleName}'`);
    }

    await this.prisma.userRoleMapping.update({
      where: { id: existingMapping.id },
      data: { deletedAt: new Date() },
    });

    return { message: `Role '${roleName}' removed from user successfully` };
  }

  /**
   * Bulk assign role to multiple users
   */
  async bulkAssignRole(
    bulkAssignDto: BulkAssignRoleDto,
  ): Promise<{ message: string; assigned: number; skipped: number }> {
    const { userIds, roleName } = bulkAssignDto;

    // Check if role exists
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName.toUpperCase(),
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role '${roleName}' not found`);
    }

    // Get existing mappings to avoid duplicates
    const existingMappings = await this.prisma.userRoleMapping.findMany({
      where: {
        userId: { in: userIds },
        roleId: role.id,
        deletedAt: null,
      },
      select: { userId: true },
    });

    const existingUserIds = existingMappings.map((mapping) => mapping.userId);
    const newUserIds = userIds.filter(
      (userId) => !existingUserIds.includes(userId),
    );

    // Verify all new users exist
    const existingUsers = await this.prisma.users.findMany({
      where: {
        id: { in: newUserIds },
        deletedAt: null,
      },
      select: { id: true },
    });

    const validUserIds = existingUsers.map((user) => user.id);

    if (validUserIds.length === 0) {
      return {
        message: 'No valid users found for assignment',
        assigned: 0,
        skipped: userIds.length,
      };
    }

    // Create new role mappings
    const newMappings = validUserIds.map((userId) => ({
      id: crypto.randomUUID(),
      userId,
      roleId: role.id,
    }));

    await this.prisma.userRoleMapping.createMany({
      data: newMappings,
    });

    return {
      message: `Role '${roleName}' bulk assignment completed`,
      assigned: validUserIds.length,
      skipped: userIds.length - validUserIds.length,
    };
  }

  /**
   * Get users with specific role
   */
  async getUsersWithRole(
    roleName: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<UserRoleResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = paginationDto;
    const skip = (page - 1) * limit;

    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName.toUpperCase(),
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role '${roleName}' not found`);
    }

    // Validate sortBy field for userRoleMapping table
    const validSortFields = [
      'id',
      'userId',
      'roleId',
      'createdAt',
      'updatedAt',
      'deletedAt',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const [userRoleMappings, total] = await Promise.all([
      this.prisma.userRoleMapping.findMany({
        where: {
          roleId: role.id,
          deletedAt: null,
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
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.userRoleMapping.count({
        where: {
          roleId: role.id,
          deletedAt: null,
        },
      }),
    ]);

    const users = userRoleMappings.map((mapping) => ({
      id: mapping.Users.id,
      email: mapping.Users.email,
      firstName: mapping.Users.firstName || undefined,
      lastName: mapping.Users.lastName || undefined,
      roles: [role.role],
      createdAt: mapping.Users.createdAt,
      roleAssignedAt: mapping.createdAt,
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      data: users,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Check if role exists
   */
  async roleExists(roleName: string): Promise<boolean> {
    const role = await this.prisma.roles.findFirst({
      where: {
        role: roleName.toUpperCase(),
        deletedAt: null,
      },
    });
    return !!role;
  }

  /**
   * Get role statistics
   */
  async getRoleStatistics() {
    const [totalRoles, totalUsers, totalPermissions, recentRoles] =
      await Promise.all([
        this.prisma.roles.count({
          where: { deletedAt: null },
        }),
        this.prisma.userRoleMapping.count({
          where: { deletedAt: null },
        }),
        this.prisma.roletransaction.count({
          where: {
            isactive: true,
            isdelete: false,
          },
        }),
        this.prisma.roles.findMany({
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            role: true,
            createdAt: true,
            _count: {
              select: {
                UserRoleMapping: {
                  where: { deletedAt: null },
                },
              },
            },
          },
        }),
      ]);

    return {
      totalRoles,
      totalUsers,
      totalPermissions,
      recentRoles: recentRoles.map((role) => ({
        name: role.role,
        createdAt: role.createdAt,
        userCount: role._count.UserRoleMapping,
      })),
    };
  }

  /**
   * Map database role to response DTO
   */
  private mapToRoleResponse(role: any): RoleResponseDto {
    return {
      id: role.id,
      role: role.role,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }
}
