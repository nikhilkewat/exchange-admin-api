import { Controller, Post, Body, UseGuards, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { UserManagementService } from '../services/user-management.service';
import { UserActionDto, UserActionResponseDto } from '../dto/user.dto';

@ApiTags('User Management - Actions')
@Controller('user-actions')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class UserActionController {
  constructor(private readonly userManagementService: UserManagementService) {}

  @Post('execute')
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Execute user action',
    description:
      'Perform administrative actions on a user account (suspend, ban, freeze withdrawals, reset 2FA, trigger password reset, edit fee tier). All actions are logged in the admin audit trail.',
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
