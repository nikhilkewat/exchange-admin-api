import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { RolePermissionsService } from '../services/role-permissions.service';
import {
  CreateRolePermissionDto,
  UpdateRolePermissionDto,
  BulkPermissionDto,
  RolePermissionResponseDto,
  RolePermissionSummaryDto,
  CopyPermissionsDto,
} from '../dto/role-permission.dto';
import { PaginationDto, PaginatedResponseDto } from '../dto/role.dto';

@ApiTags('Role Management - Permissions')
@Controller('role-management/permissions')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class RolePermissionsController {
  constructor(
    private readonly rolePermissionsService: RolePermissionsService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions([{ page: 'role-permissions', action: 'canadd' }])
  @ApiOperation({
    summary: 'Create role permission',
    description:
      'Create a new permission for a role on a specific page/module. Requires add permissions on role-permissions page.',
  })
  @ApiBody({ type: CreateRolePermissionDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Permission created successfully',
    type: RolePermissionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Permission already exists for this role and page combination',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role or page not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createRolePermission(
    @Body() createDto: CreateRolePermissionDto,
  ): Promise<RolePermissionResponseDto> {
    return this.rolePermissionsService.createRolePermission(createDto);
  }

  @Get('role/:roleId')
  @Permissions([{ page: 'role-permissions', action: 'canview' }])
  @ApiOperation({
    summary: 'Get permissions for a role',
    description:
      'Retrieve all permissions assigned to a specific role with pagination.',
  })
  @ApiParam({
    name: 'roleId',
    description: 'Role UUID',
    example: 'uuid-v4-string',
  })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permissions retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/RolePermissionResponseDto' },
        },
        total: { type: 'number', example: 15 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 2 },
        hasNext: { type: 'boolean', example: true },
        hasPrev: { type: 'boolean', example: false },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  async getRolePermissions(
    @Param('roleId') roleId: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RolePermissionResponseDto>> {
    return this.rolePermissionsService.getRolePermissions(
      roleId,
      paginationDto,
    );
  }

  @Get('page/:pageId')
  @Permissions([{ page: 'role-permissions', action: 'canview' }])
  @ApiOperation({
    summary: 'Get permissions for a page',
    description:
      'Retrieve all permissions assigned to a specific page/module with pagination.',
  })
  @ApiParam({
    name: 'pageId',
    description: 'Page UUID',
    example: 'uuid-v4-string',
  })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permissions retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/RolePermissionResponseDto' },
        },
        total: { type: 'number', example: 8 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 1 },
        hasNext: { type: 'boolean', example: false },
        hasPrev: { type: 'boolean', example: false },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Page not found',
  })
  async getPagePermissions(
    @Param('pageId') pageId: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RolePermissionResponseDto>> {
    return this.rolePermissionsService.getPagePermissions(
      pageId,
      paginationDto,
    );
  }

  @Get(':permissionId')
  @Permissions([{ page: 'role-permissions', action: 'canview' }])
  @ApiOperation({
    summary: 'Get permission by ID',
    description: 'Retrieve detailed information about a specific permission.',
  })
  @ApiParam({
    name: 'permissionId',
    description: 'Permission UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission retrieved successfully',
    type: RolePermissionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Permission not found',
  })
  async getPermissionById(
    @Param('permissionId') permissionId: string,
  ): Promise<RolePermissionResponseDto> {
    return this.rolePermissionsService.getPermissionById(permissionId);
  }

  @Put(':permissionId')
  @Permissions([{ page: 'role-permissions', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update role permission',
    description:
      'Update permission settings for a specific role-page combination.',
  })
  @ApiParam({
    name: 'permissionId',
    description: 'Permission UUID',
    example: 'uuid-v4-string',
  })
  @ApiBody({ type: UpdateRolePermissionDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission updated successfully',
    type: RolePermissionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Permission not found',
  })
  async updateRolePermission(
    @Param('permissionId') permissionId: string,
    @Body() updateDto: UpdateRolePermissionDto,
  ): Promise<RolePermissionResponseDto> {
    return this.rolePermissionsService.updateRolePermission(
      permissionId,
      updateDto,
    );
  }

  @Delete(':permissionId')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'role-permissions', action: 'candelete' }])
  @ApiOperation({
    summary: 'Delete role permission',
    description:
      'Delete a specific permission. This removes access for the role to the specified page.',
  })
  @ApiParam({
    name: 'permissionId',
    description: 'Permission UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example:
            "Permission for role 'CONTENT_MANAGER' on page 'User Management' deleted successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Permission not found',
  })
  async deleteRolePermission(
    @Param('permissionId') permissionId: string,
  ): Promise<{ message: string }> {
    return this.rolePermissionsService.deleteRolePermission(permissionId);
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'role-permissions', action: 'canadd' }])
  @ApiOperation({
    summary: 'Bulk create permissions',
    description:
      'Create permissions for a role on multiple pages at once with the same permission settings.',
  })
  @ApiBody({ type: BulkPermissionDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bulk permission creation completed',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example:
            "Bulk permission creation completed for role 'CONTENT_MANAGER'",
        },
        created: { type: 'number', example: 8 },
        skipped: { type: 'number', example: 2 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid page IDs provided',
  })
  async bulkCreatePermissions(
    @Body() bulkDto: BulkPermissionDto,
  ): Promise<{ message: string; created: number; skipped: number }> {
    return this.rolePermissionsService.bulkCreatePermissions(bulkDto);
  }

  @Post('copy')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'role-permissions', action: 'canadd' }])
  @ApiOperation({
    summary: 'Copy permissions between roles',
    description:
      'Copy all permissions from one role to another. Optionally overwrite existing permissions.',
  })
  @ApiBody({ type: CopyPermissionsDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permissions copied successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: "Permissions copied from 'SOURCE_ROLE' to 'TARGET_ROLE'",
        },
        copied: { type: 'number', example: 12 },
        skipped: { type: 'number', example: 3 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Source or target role not found',
  })
  async copyPermissions(
    @Body() copyDto: CopyPermissionsDto,
  ): Promise<{ message: string; copied: number; skipped: number }> {
    return this.rolePermissionsService.copyPermissions(copyDto);
  }

  @Get('summary/:roleId')
  @Permissions([{ page: 'role-permissions', action: 'canview' }])
  @ApiOperation({
    summary: 'Get role permission summary',
    description:
      'Get a comprehensive summary of permissions for a specific role.',
  })
  @ApiParam({
    name: 'roleId',
    description: 'Role UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission summary retrieved successfully',
    type: RolePermissionSummaryDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  async getRolePermissionSummary(
    @Param('roleId') roleId: string,
  ): Promise<RolePermissionSummaryDto> {
    return this.rolePermissionsService.getRolePermissionSummary(roleId);
  }

  @Get('statistics/overview')
  @Permissions([{ page: 'role-permissions', action: 'canview' }])
  @ApiOperation({
    summary: 'Get permission statistics',
    description:
      'Retrieve comprehensive statistics about permissions in the system.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalPermissions: { type: 'number', example: 145 },
        activePermissions: { type: 'number', example: 132 },
        roleCount: { type: 'number', example: 15 },
        pageCount: { type: 'number', example: 25 },
        mostPermissiveRoles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', example: 'SUPER_ADMIN' },
              permissionCount: { type: 'number', example: 25 },
            },
          },
        },
      },
    },
  })
  async getPermissionStatistics() {
    return this.rolePermissionsService.getPermissionStatistics();
  }
}
