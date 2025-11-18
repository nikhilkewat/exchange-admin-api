import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as crypto from 'crypto';
import {
  CreateRolePermissionDto,
  UpdateRolePermissionDto,
  BulkPermissionDto,
  RolePermissionResponseDto,
  RolePermissionSummaryDto,
  CopyPermissionsDto,
} from '../dto/role-permission.dto';
import { PaginationDto, PaginatedResponseDto } from '../dto/role.dto';

@Injectable()
export class RolePermissionsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new role permission
   */
  async createRolePermission(
    createDto: CreateRolePermissionDto,
  ): Promise<RolePermissionResponseDto> {
    // Validate role exists
    const role = await this.prisma.roles.findFirst({
      where: {
        id: createDto.roleId,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${createDto.roleId} not found`);
    }

    // Validate page exists
    const page = await this.prisma.pagemaster.findFirst({
      where: { id: createDto.pageId },
    });

    if (!page) {
      throw new NotFoundException(`Page with ID ${createDto.pageId} not found`);
    }

    // Check if permission already exists
    const existingPermission = await this.prisma.roletransaction.findFirst({
      where: {
        roleid: createDto.roleId,
        pageid: createDto.pageId,
        isdelete: false,
      },
    });

    if (existingPermission) {
      throw new ConflictException(
        `Permission already exists for this role and page combination`,
      );
    }

    const newPermission = await this.prisma.roletransaction.create({
      data: {
        id: crypto.randomUUID(),
        roleid: createDto.roleId,
        pageid: createDto.pageId,
        canview: createDto.canView ?? true,
        canadd: createDto.canAdd ?? true,
        canupdate: createDto.canUpdate ?? true,
        candelete: createDto.canDelete ?? true,
        showinmenu: createDto.showInMenu ?? true,
        isactive: createDto.isActive ?? true,
        isdelete: false,
      },
      include: {
        Roles: true,
        pagemaster: true,
      },
    });

    return this.mapToPermissionResponse(newPermission);
  }

  /**
   * Get all permissions for a role
   */
  async getRolePermissions(
    roleId: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RolePermissionResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdat',
      sortOrder = 'desc',
    } = paginationDto;
    const skip = (page - 1) * limit;

    // Validate role exists
    const role = await this.prisma.roles.findFirst({
      where: {
        id: roleId,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    // Validate sortBy field for roletransaction table
    const validSortFields = [
      'id',
      'pageid',
      'roleid',
      'canview',
      'canadd',
      'canupdate',
      'candelete',
      'showinmenu',
      'isactive',
      'isdelete',
      'createdat',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdat';

    const [permissions, total] = await Promise.all([
      this.prisma.roletransaction.findMany({
        where: {
          roleid: roleId,
          isdelete: false,
        },
        include: {
          Roles: true,
          pagemaster: true,
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.roletransaction.count({
        where: {
          roleid: roleId,
          isdelete: false,
        },
      }),
    ]);

    const mappedPermissions = permissions.map((permission) =>
      this.mapToPermissionResponse(permission),
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data: mappedPermissions,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get all permissions for a page
   */
  async getPagePermissions(
    pageId: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RolePermissionResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdat',
      sortOrder = 'desc',
    } = paginationDto;
    const skip = (page - 1) * limit;

    // Validate page exists
    const pageExists = await this.prisma.pagemaster.findFirst({
      where: { id: pageId },
    });

    if (!pageExists) {
      throw new NotFoundException(`Page with ID ${pageId} not found`);
    }

    // Validate sortBy field for roletransaction table
    const validSortFields = [
      'id',
      'pageid',
      'roleid',
      'canview',
      'canadd',
      'canupdate',
      'candelete',
      'showinmenu',
      'isactive',
      'isdelete',
      'createdat',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdat';

    const [permissions, total] = await Promise.all([
      this.prisma.roletransaction.findMany({
        where: {
          pageid: pageId,
          isdelete: false,
        },
        include: {
          Roles: true,
          pagemaster: true,
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.roletransaction.count({
        where: {
          pageid: pageId,
          isdelete: false,
        },
      }),
    ]);

    const mappedPermissions = permissions.map((permission) =>
      this.mapToPermissionResponse(permission),
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data: mappedPermissions,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get specific permission by ID
   */
  async getPermissionById(
    permissionId: string,
  ): Promise<RolePermissionResponseDto> {
    const permission = await this.prisma.roletransaction.findFirst({
      where: {
        id: permissionId,
        isdelete: false,
      },
      include: {
        Roles: true,
        pagemaster: true,
      },
    });

    if (!permission) {
      throw new NotFoundException(
        `Permission with ID ${permissionId} not found`,
      );
    }

    return this.mapToPermissionResponse(permission);
  }

  /**
   * Update role permission
   */
  async updateRolePermission(
    permissionId: string,
    updateDto: UpdateRolePermissionDto,
  ): Promise<RolePermissionResponseDto> {
    const existingPermission = await this.prisma.roletransaction.findFirst({
      where: {
        id: permissionId,
        isdelete: false,
      },
    });

    if (!existingPermission) {
      throw new NotFoundException(
        `Permission with ID ${permissionId} not found`,
      );
    }

    const updatedPermission = await this.prisma.roletransaction.update({
      where: { id: permissionId },
      data: {
        canview: updateDto.canView ?? existingPermission.canview,
        canadd: updateDto.canAdd ?? existingPermission.canadd,
        canupdate: updateDto.canUpdate ?? existingPermission.canupdate,
        candelete: updateDto.canDelete ?? existingPermission.candelete,
        showinmenu: updateDto.showInMenu ?? existingPermission.showinmenu,
        isactive: updateDto.isActive ?? existingPermission.isactive,
      },
      include: {
        Roles: true,
        pagemaster: true,
      },
    });

    return this.mapToPermissionResponse(updatedPermission);
  }

  /**
   * Delete role permission
   */
  async deleteRolePermission(
    permissionId: string,
  ): Promise<{ message: string }> {
    const existingPermission = await this.prisma.roletransaction.findFirst({
      where: {
        id: permissionId,
        isdelete: false,
      },
      include: {
        Roles: true,
        pagemaster: true,
      },
    });

    if (!existingPermission) {
      throw new NotFoundException(
        `Permission with ID ${permissionId} not found`,
      );
    }

    await this.prisma.roletransaction.update({
      where: { id: permissionId },
      data: { isdelete: true },
    });

    return {
      message: `Permission for role '${existingPermission.Roles.role}' on page '${existingPermission.pagemaster?.pagename}' deleted successfully`,
    };
  }

  /**
   * Bulk create permissions for a role
   */
  async bulkCreatePermissions(
    bulkDto: BulkPermissionDto,
  ): Promise<{ message: string; created: number; skipped: number }> {
    const { roleId, pageIds, permissions } = bulkDto;

    // Validate role exists
    const role = await this.prisma.roles.findFirst({
      where: {
        id: roleId,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    // Validate all pages exist
    const existingPages = await this.prisma.pagemaster.findMany({
      where: { id: { in: pageIds } },
      select: { id: true },
    });

    const validPageIds = existingPages.map((page) => page.id);
    const invalidPageIds = pageIds.filter((id) => !validPageIds.includes(id));

    if (invalidPageIds.length > 0) {
      throw new BadRequestException(
        `Invalid page IDs: ${invalidPageIds.join(', ')}`,
      );
    }

    // Check existing permissions
    const existingPermissions = await this.prisma.roletransaction.findMany({
      where: {
        roleid: roleId,
        pageid: { in: validPageIds },
        isdelete: false,
      },
      select: { pageid: true },
    });

    const existingPageIds = existingPermissions.map((p) => p.pageid);
    const newPageIds = validPageIds.filter(
      (id) => !existingPageIds.includes(id),
    );

    // Create new permissions
    const newPermissions = newPageIds.map((pageId) => ({
      id: crypto.randomUUID(),
      roleid: roleId,
      pageid: pageId,
      canview: permissions.canView ?? true,
      canadd: permissions.canAdd ?? true,
      canupdate: permissions.canUpdate ?? true,
      candelete: permissions.canDelete ?? true,
      showinmenu: permissions.showInMenu ?? true,
      isactive: permissions.isActive ?? true,
      isdelete: false,
    }));

    if (newPermissions.length > 0) {
      await this.prisma.roletransaction.createMany({
        data: newPermissions,
      });
    }

    return {
      message: `Bulk permission creation completed for role '${role.role}'`,
      created: newPermissions.length,
      skipped: existingPageIds.length,
    };
  }

  /**
   * Copy permissions from one role to another
   */
  async copyPermissions(
    copyDto: CopyPermissionsDto,
  ): Promise<{ message: string; copied: number; skipped: number }> {
    const { sourceRoleId, targetRoleId, overwrite } = copyDto;

    // Validate both roles exist
    const [sourceRole, targetRole] = await Promise.all([
      this.prisma.roles.findFirst({
        where: { id: sourceRoleId, deletedAt: null },
      }),
      this.prisma.roles.findFirst({
        where: { id: targetRoleId, deletedAt: null },
      }),
    ]);

    if (!sourceRole) {
      throw new NotFoundException(
        `Source role with ID ${sourceRoleId} not found`,
      );
    }

    if (!targetRole) {
      throw new NotFoundException(
        `Target role with ID ${targetRoleId} not found`,
      );
    }

    // Get source permissions
    const sourcePermissions = await this.prisma.roletransaction.findMany({
      where: {
        roleid: sourceRoleId,
        isdelete: false,
      },
    });

    if (sourcePermissions.length === 0) {
      return {
        message: `No permissions found for source role '${sourceRole.role}'`,
        copied: 0,
        skipped: 0,
      };
    }

    // Get existing target permissions
    const existingTargetPermissions =
      await this.prisma.roletransaction.findMany({
        where: {
          roleid: targetRoleId,
          isdelete: false,
        },
        select: { pageid: true },
      });

    const existingPageIds = existingTargetPermissions.map((p) => p.pageid);

    let newPermissions = sourcePermissions.filter(
      (p) => !existingPageIds.includes(p.pageid),
    );
    let skippedCount = sourcePermissions.length - newPermissions.length;

    if (overwrite && existingPageIds.length > 0) {
      // Delete existing permissions for pages that will be overwritten
      const overwritePageIds = sourcePermissions
        .filter((p) => p.pageid && existingPageIds.includes(p.pageid))
        .map((p) => p.pageid!); // Use non-null assertion since we filtered out nulls

      if (overwritePageIds.length > 0) {
        await this.prisma.roletransaction.updateMany({
          where: {
            roleid: targetRoleId,
            pageid: { in: overwritePageIds },
            isdelete: false,
          },
          data: { isdelete: true },
        });

        // Include overwritten permissions in new permissions
        newPermissions = sourcePermissions;
        skippedCount = 0;
      }
    }

    // Create new permissions
    const permissionsToCreate = newPermissions.map((permission) => ({
      id: crypto.randomUUID(),
      roleid: targetRoleId,
      pageid: permission.pageid,
      canview: permission.canview,
      canadd: permission.canadd,
      canupdate: permission.canupdate,
      candelete: permission.candelete,
      showinmenu: permission.showinmenu,
      isactive: permission.isactive,
      isdelete: false,
    }));

    if (permissionsToCreate.length > 0) {
      await this.prisma.roletransaction.createMany({
        data: permissionsToCreate,
      });
    }

    return {
      message: `Permissions copied from '${sourceRole.role}' to '${targetRole.role}'`,
      copied: permissionsToCreate.length,
      skipped: skippedCount,
    };
  }

  /**
   * Get role permission summary
   */
  async getRolePermissionSummary(
    roleId: string,
  ): Promise<RolePermissionSummaryDto> {
    const role = await this.prisma.roles.findFirst({
      where: {
        id: roleId,
        deletedAt: null,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    const permissions = await this.prisma.roletransaction.findMany({
      where: {
        roleid: roleId,
        isdelete: false,
      },
      include: {
        pagemaster: true,
      },
    });

    const activePermissions = permissions.filter((p) => p.isactive);
    const viewablePages = permissions.filter((p) => p.canview && p.isactive);
    const editablePages = permissions.filter(
      (p) => (p.canadd || p.canupdate || p.candelete) && p.isactive,
    );

    return {
      roleName: role.role,
      totalPermissions: permissions.length,
      activePermissions: activePermissions.length,
      viewablePages: viewablePages.length,
      editablePages: editablePages.length,
      accessiblePages: permissions
        .filter((p) => p.isactive && p.pagemaster)
        .map((p) => p.pagemaster!.pagename!)
        .filter((name) => name !== null),
    };
  }

  /**
   * Get permission statistics
   */
  async getPermissionStatistics() {
    const [totalPermissions, activePermissions, roleCount, pageCount] =
      await Promise.all([
        this.prisma.roletransaction.count({
          where: { isdelete: false },
        }),
        this.prisma.roletransaction.count({
          where: {
            isdelete: false,
            isactive: true,
          },
        }),
        this.prisma.roles.count({
          where: { deletedAt: null },
        }),
        this.prisma.pagemaster.count(),
      ]);

    // Get most permissive roles (roles with most permissions)
    const mostPermissiveRoles = await this.prisma.roles.findMany({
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
          },
        },
      },
      orderBy: {
        roletransaction: {
          _count: 'desc',
        },
      },
      take: 5,
    });

    return {
      totalPermissions,
      activePermissions,
      roleCount,
      pageCount,
      mostPermissiveRoles: mostPermissiveRoles.map((role) => ({
        name: role.role,
        permissionCount: role._count.roletransaction,
      })),
    };
  }

  /**
   * Map database permission to response DTO
   */
  private mapToPermissionResponse(permission: any): RolePermissionResponseDto {
    return {
      id: permission.id,
      roleId: permission.roleid,
      roleName: permission.Roles?.role || 'Unknown',
      pageId: permission.pageid,
      pageName: permission.pagemaster?.pagename || 'Unknown',
      canView: permission.canview ?? false,
      canAdd: permission.canadd ?? false,
      canUpdate: permission.canupdate ?? false,
      canDelete: permission.candelete ?? false,
      showInMenu: permission.showinmenu ?? false,
      isActive: permission.isactive ?? false,
      createdAt: permission.createdat,
    };
  }
}
