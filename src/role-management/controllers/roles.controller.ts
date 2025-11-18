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
import { RoleManagementService } from '../services/role-management.service';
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

@ApiTags('Role Management - Roles')
@Controller('role-management/roles')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class RolesController {
  constructor(private readonly roleManagementService: RoleManagementService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions([{ page: 'role-management', action: 'canadd' }])
  @ApiOperation({
    summary: 'Create a new role',
    description:
      'Create a new role in the system. Requires ADMIN or SUPER_ADMIN role with add permissions on role-management page.',
  })
  @ApiBody({ type: CreateRoleDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Role created successfully',
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Role already exists',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        message: {
          type: 'string',
          example: "Role 'CONTENT_MANAGER' already exists",
        },
        error: { type: 'string', example: 'Conflict' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createRole(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<RoleResponseDto> {
    return this.roleManagementService.createRole(createRoleDto);
  }

  @Get()
  @Permissions([{ page: 'role-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all roles with pagination',
    description:
      'Retrieve a paginated list of all roles. Supports filtering and sorting.',
  })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Roles retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/RoleResponseDto' },
        },
        total: { type: 'number', example: 25 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 3 },
        hasNext: { type: 'boolean', example: true },
        hasPrev: { type: 'boolean', example: false },
      },
    },
  })
  async getAllRoles(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RoleResponseDto>> {
    return this.roleManagementService.getAllRoles(paginationDto);
  }

  @Get(':id')
  @Permissions([{ page: 'role-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get role by ID',
    description:
      'Retrieve detailed information about a specific role by its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Role UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role retrieved successfully',
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Role with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async getRoleById(@Param('id') id: string): Promise<RoleResponseDto> {
    return this.roleManagementService.getRoleById(id);
  }

  @Get('by-name/:roleName')
  @Permissions([{ page: 'role-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get role by name',
    description:
      'Retrieve detailed information about a specific role by its name.',
  })
  @ApiParam({
    name: 'roleName',
    description: 'Role name (case-insensitive)',
    example: 'CONTENT_MANAGER',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role retrieved successfully',
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  async getRoleByName(
    @Param('roleName') roleName: string,
  ): Promise<RoleResponseDto> {
    return this.roleManagementService.getRoleByName(roleName);
  }

  @Put(':id')
  @Permissions([{ page: 'role-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update role',
    description: 'Update an existing role. Only role name can be modified.',
  })
  @ApiParam({
    name: 'id',
    description: 'Role UUID',
    example: 'uuid-v4-string',
  })
  @ApiBody({ type: UpdateRoleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role updated successfully',
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Role name already exists',
  })
  async updateRole(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<RoleResponseDto> {
    return this.roleManagementService.updateRole(id, updateRoleDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'role-management', action: 'candelete' }])
  @ApiOperation({
    summary: 'Delete role',
    description:
      'Soft delete a role. Role cannot be deleted if it has assigned users.',
  })
  @ApiParam({
    name: 'id',
    description: 'Role UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: "Role 'CONTENT_MANAGER' deleted successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot delete role - has assigned users',
  })
  async deleteRole(@Param('id') id: string): Promise<{ message: string }> {
    return this.roleManagementService.deleteRole(id);
  }

  @Post('assign')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Assign role to user',
    description:
      'Assign a specific role to a user. Role must exist and user must not already have this role.',
  })
  @ApiBody({ type: AssignRoleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role assigned successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: "Role 'CONTENT_MANAGER' assigned to user successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or role not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'User already has this role',
  })
  async assignRole(
    @Body() assignRoleDto: AssignRoleDto,
  ): Promise<{ message: string }> {
    return this.roleManagementService.assignRole(assignRoleDto);
  }

  @Delete('remove/:userId/:roleName')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Remove role from user',
    description: 'Remove a specific role from a user.',
  })
  @ApiParam({
    name: 'userId',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiParam({
    name: 'roleName',
    description: 'Role name to remove',
    example: 'CONTENT_MANAGER',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role removed successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: "Role 'CONTENT_MANAGER' removed from user successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User does not have this role or role not found',
  })
  async removeRole(
    @Param('userId') userId: string,
    @Param('roleName') roleName: string,
  ): Promise<{ message: string }> {
    return this.roleManagementService.removeRole(userId, roleName);
  }

  @Post('bulk-assign')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Bulk assign role to multiple users',
    description:
      'Assign a role to multiple users at once. Skips users who already have the role.',
  })
  @ApiBody({ type: BulkAssignRoleDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bulk assignment completed',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: "Role 'CONTENT_MANAGER' bulk assignment completed",
        },
        assigned: { type: 'number', example: 5 },
        skipped: { type: 'number', example: 2 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found',
  })
  async bulkAssignRole(
    @Body() bulkAssignDto: BulkAssignRoleDto,
  ): Promise<{ message: string; assigned: number; skipped: number }> {
    return this.roleManagementService.bulkAssignRole(bulkAssignDto);
  }

  @Get('users/:roleName')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get users with specific role',
    description: 'Retrieve a paginated list of users who have a specific role.',
  })
  @ApiParam({
    name: 'roleName',
    description: 'Role name',
    example: 'CONTENT_MANAGER',
  })
  @ApiQuery({ type: PaginationDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Users retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/UserRoleResponseDto' },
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
  async getUsersWithRole(
    @Param('roleName') roleName: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<UserRoleResponseDto>> {
    return this.roleManagementService.getUsersWithRole(roleName, paginationDto);
  }

  @Get('statistics/overview')
  @Permissions([{ page: 'role-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get role statistics',
    description: 'Retrieve comprehensive statistics about roles in the system.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalRoles: { type: 'number', example: 15 },
        totalUsers: { type: 'number', example: 250 },
        totalPermissions: { type: 'number', example: 45 },
        recentRoles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', example: 'CONTENT_MANAGER' },
              createdAt: { type: 'string', format: 'date-time' },
              userCount: { type: 'number', example: 5 },
            },
          },
        },
      },
    },
  })
  async getRoleStatistics() {
    return this.roleManagementService.getRoleStatistics();
  }

  @Get('check/:roleName')
  @Permissions([{ page: 'role-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Check if role exists',
    description: 'Check if a specific role exists in the system.',
  })
  @ApiParam({
    name: 'roleName',
    description: 'Role name to check',
    example: 'CONTENT_MANAGER',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role existence check result',
    schema: {
      type: 'object',
      properties: {
        exists: { type: 'boolean', example: true },
        roleName: { type: 'string', example: 'CONTENT_MANAGER' },
      },
    },
  })
  async checkRoleExists(
    @Param('roleName') roleName: string,
  ): Promise<{ exists: boolean; roleName: string }> {
    const exists = await this.roleManagementService.roleExists(roleName);
    return { exists, roleName: roleName.toUpperCase() };
  }
}
