import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  Put,
  Body,
  Post,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { UserManagementService } from '../services/user-management.service';
import {
  UserManagementResponseDto,
  UserFilterDto,
  UserPaginationDto,
  UpdateKycStatusDto,
  UserProfileDto,
  UserWalletDto,
  UserWalletFullDto,
  UserTradeHistoryDto,
  UserOrderHistoryDto,
  UserDepositHistoryDto,
  UserWithdrawalHistoryDto,
  UserActivityDto,
  UserActionDto,
  UserActionResponseDto,
} from '../dto/user.dto';
import { PendingKycPaginationDto } from '../dto/pending-kyc.dto';
import {
  PaginationDto,
  PaginatedResponseDto,
  RoleResponseDto,
} from '../../role-management/dto/role.dto';
import {
  createPaginatedResponseSchema,
  ApiPaginationQuery,
} from '../../role-management/schemas/pagination.schema';

@ApiTags('User Management')
@Controller('user-management')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class UserManagementController {
  constructor(private readonly userManagementService: UserManagementService) {}

  @Get('roles')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all available roles',
    description:
      'Retrieve a list of all available roles that can be assigned to users.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Roles retrieved successfully',
    type: [RoleResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getAllRoles(): Promise<{ id: string; role: string }[]> {
    return this.userManagementService.getAllRoles();
  }

  @Get('users')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all users with pagination and filtering',
    description:
      'Retrieve a paginated list of all users. Supports filtering by various criteria. **Special behavior**: Use limit=0 to retrieve ALL users without pagination (ignores page parameter).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      'Users retrieved successfully. When limit=0: totalPages=1, hasNext=false, hasPrev=false.',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/UserManagementResponseDto',
          },
        },
        total: { type: 'number', example: 150 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 15 },
        hasNext: { type: 'boolean', example: true },
        hasPrev: { type: 'boolean', example: false },
        summary: {
          type: 'object',
          properties: {
            totalUsers: { type: 'number', example: 150 },
            newUsers24h: { type: 'number', example: 25 },
            pendingKyc: { type: 'number', example: 12 },
            bannedUsers: { type: 'number', example: 5 },
            formPending: { type: 'number', example: 8 },
          },
        },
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
  async getAllUsers(
    @Query() paginationDto: UserPaginationDto,
    @Query() filterDto: UserFilterDto,
  ): Promise<any> {
    return this.userManagementService.getAllUsers(paginationDto, filterDto);
  }

  @Get('users/pending-kyc')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get users with pending KYC status',
    description:
      'Retrieve a paginated list of users with pending KYC verification, including days since submission.',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by KYC verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Users with pending KYC retrieved successfully.',
    schema: createPaginatedResponseSchema(
      '#/components/schemas/UserManagementResponseDto',
      'Paginated list of users with pending KYC status, including days since submission.',
      {
        total: 15,
        page: 1,
        limit: 10,
        totalPages: 2,
        hasNext: true,
        hasPrev: false,
      },
    ),
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getPendingKycUsers(
    @Query() paginationDto: PendingKycPaginationDto,
  ): Promise<PaginatedResponseDto<UserManagementResponseDto>> {
    return this.userManagementService.getPendingKycUsers(paginationDto);
  }

  @Get('users/:id')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user by ID',
    description:
      'Retrieve detailed information about a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User retrieved successfully',
    type: UserManagementResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserById(
    @Param('id') id: string,
  ): Promise<UserManagementResponseDto> {
    return this.userManagementService.getUserById(id);
  }

  @Get('users/:id/profile')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user profile information',
    description:
      'Retrieve detailed profile information for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User profile retrieved successfully',
    type: UserProfileDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserProfile(@Param('id') id: string): Promise<UserProfileDto> {
    return this.userManagementService.getUserProfile(id);
  }

  @Get('users/:id/wallets')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user wallets information',
    description:
      'Retrieve all crypto wallet balances for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User wallets retrieved successfully',
    type: [UserWalletDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserWallets(@Param('id') id: string): Promise<UserWalletDto[]> {
    return this.userManagementService.getUserWallets(id);
  }

  @Get('users/:id/wallets/full')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get complete user wallets information',
    description:
      'Retrieve all crypto wallet information including all database fields for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User wallets with full details retrieved successfully',
    type: 'array',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserWalletsWithFullDetails(@Param('id') id: string): Promise<any[]> {
    return this.userManagementService.getUserWalletsWithFullDetails(id);
  }

  @Get('users/:id/trade-history')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user trade history',
    description: 'Retrieve trade history for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User trade history retrieved successfully',
    type: [UserTradeHistoryDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserTradeHistory(
    @Param('id') id: string,
  ): Promise<UserTradeHistoryDto[]> {
    return this.userManagementService.getUserTradeHistory(id);
  }

  @Get('users/:id/order-history')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user order history',
    description: 'Retrieve order history for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User order history retrieved successfully',
    type: [UserOrderHistoryDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserOrderHistory(
    @Param('id') id: string,
  ): Promise<UserOrderHistoryDto[]> {
    return this.userManagementService.getUserOrderHistory(id);
  }

  @Get('users/:id/deposit-history')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user deposit history',
    description: 'Retrieve deposit history for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User deposit history retrieved successfully',
    type: [UserDepositHistoryDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserDepositHistory(
    @Param('id') id: string,
  ): Promise<UserDepositHistoryDto[]> {
    return this.userManagementService.getUserDepositHistory(id);
  }

  @Get('users/:id/withdrawal-history')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user withdrawal history',
    description: 'Retrieve withdrawal history for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User withdrawal history retrieved successfully',
    type: [UserWithdrawalHistoryDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserWithdrawalHistory(
    @Param('id') id: string,
  ): Promise<UserWithdrawalHistoryDto[]> {
    return this.userManagementService.getUserWithdrawalHistory(id);
  }

  @Get('users/:id/activity')
  @Permissions([{ page: 'user-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user activity log',
    description: 'Retrieve activity log for a specific user by their ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User activity log retrieved successfully',
    type: [UserActivityDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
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
  async getUserActivityLog(
    @Param('id') id: string,
  ): Promise<UserActivityDto[]> {
    return this.userManagementService.getUserActivityLog(id);
  }

  @Put('users/:id/kyc-status')
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update user KYC verification status',
    description:
      'Update the KYC (Know Your Customer) verification status for a specific user. This action requires proper permissions and affects user account verification level.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'KYC status updated successfully',
    type: UserManagementResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid KYC status value',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'array',
          items: { type: 'string' },
          example: [
            'KYC status must be one of: PENDING, APPROVED, NOTREADY, REJECTED',
          ],
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for KYC updates',
  })
  async updateKycStatus(
    @Param('id') id: string,
    @Body() updateKycStatusDto: UpdateKycStatusDto,
  ): Promise<UserManagementResponseDto> {
    return this.userManagementService.updateKycStatus(id, updateKycStatusDto);
  }

  @Post('users/:id/assign-role')
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Assign role to user',
    description:
      'Assign a specific role to a user by their ID. This is a dedicated endpoint for role assignment.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role assigned successfully',
    type: UserActionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or role not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'User already has this role',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        message: { type: 'string', example: 'User already has role ADMIN' },
        error: { type: 'string', example: 'Conflict' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid role name',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Role name is required' },
        error: { type: 'string', example: 'Bad Request' },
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
  async assignRoleToUser(
    @Param('id') userId: string,
    @Body('roleName') roleName: string,
  ): Promise<UserActionResponseDto> {
    const actionDto: UserActionDto = {
      userId,
      action: 'assign_role',
      roleName,
    };
    return this.userManagementService.executeUserAction(actionDto);
  }

  @Post('users/:id/remove-role')
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Remove role from user',
    description:
      'Remove a specific role from a user by their ID. This is a dedicated endpoint for role removal.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role removed successfully',
    type: UserActionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or role not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid role name',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Role name is required' },
        error: { type: 'string', example: 'Bad Request' },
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
  async removeRoleFromUser(
    @Param('id') userId: string,
    @Body('roleName') roleName: string,
  ): Promise<UserActionResponseDto> {
    const actionDto: UserActionDto = {
      userId,
      action: 'remove_role',
      roleName,
    };
    return this.userManagementService.executeUserAction(actionDto);
  }

  @Post('users/actions')
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Execute user action',
    description:
      'Perform administrative actions on a user account (suspend, ban, freeze withdrawals, reset 2FA, trigger password reset, edit fee tier, assign role, remove role).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User action executed successfully',
    type: UserActionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid action or missing required parameters',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Fee tier is required for this action',
        },
        error: { type: 'string', example: 'Bad Request' },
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
  async executeUserAction(
    @Body() actionDto: UserActionDto,
  ): Promise<UserActionResponseDto> {
    return this.userManagementService.executeUserAction(actionDto);
  }
}
