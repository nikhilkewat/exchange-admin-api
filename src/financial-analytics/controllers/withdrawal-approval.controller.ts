import { Controller, Get, Post, Body, UseGuards, HttpStatus, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { WithdrawalApprovalService } from '../services/withdrawal-approval.service';
import { WithdrawalApprovalDto, PendingWithdrawalDto, WithdrawalApprovalAction } from '../dto/withdrawal-approval.dto';

@ApiTags('Financial Analytics - Withdrawal Approval')
@Controller('financial-analytics/withdrawal-approval')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class WithdrawalApprovalController {
  constructor(
    private readonly withdrawalApprovalService: WithdrawalApprovalService,
  ) {}

  @Get('pending')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get pending withdrawals requiring approval',
    description: 'Retrieve all pending withdrawals that require manual approval by a Finance Manager. These include high-value transactions and transactions from high-risk users.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pending withdrawals retrieved successfully',
    type: [PendingWithdrawalDto],
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getPendingWithdrawals(): Promise<PendingWithdrawalDto[]> {
    return this.withdrawalApprovalService.getPendingWithdrawals();
  }

  @Post('process/:id')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Process a pending withdrawal approval',
    description: 'Approve or reject a pending withdrawal. Approval triggers the API call to Fireblocks to process the transaction.',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the withdrawal to process',
    example: 'uuid-v4-string',
  })
  @ApiBody({
    type: WithdrawalApprovalDto,
    description: 'The approval action and optional comment',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Withdrawal processed successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Withdrawal not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid approval action or withdrawal state',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async processWithdrawal(
    @Param('id') withdrawalId: string,
    @Body() approvalDto: WithdrawalApprovalDto,
  ): Promise<any> {
    // In a real implementation, you would get the approver ID from the JWT token
    const approverId = 'finance-manager-id'; // This would come from the authenticated user
    
    return this.withdrawalApprovalService.processWithdrawalApproval(
      withdrawalId,
      approvalDto.action,
      approverId,
      approvalDto.comment,
    );
  }

  @Post('approve/:id')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Approve a pending withdrawal',
    description: 'Approve a pending withdrawal and trigger the API call to Fireblocks to process the transaction.',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the withdrawal to approve',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Withdrawal approved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Withdrawal not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid withdrawal state',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async approveWithdrawal(
    @Param('id') withdrawalId: string,
  ): Promise<any> {
    // In a real implementation, you would get the approver ID from the JWT token
    const approverId = 'finance-manager-id'; // This would come from the authenticated user
    
    return this.withdrawalApprovalService.processWithdrawalApproval(
      withdrawalId,
      WithdrawalApprovalAction.APPROVE,
      approverId,
      'Approved by Finance Manager',
    );
  }

  @Post('reject/:id')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Reject a pending withdrawal',
    description: 'Reject a pending withdrawal and update its status to rejected.',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the withdrawal to reject',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Withdrawal rejected successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Withdrawal not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid withdrawal state',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async rejectWithdrawal(
    @Param('id') withdrawalId: string,
  ): Promise<any> {
    // In a real implementation, you would get the approver ID from the JWT token
    const approverId = 'finance-manager-id'; // This would come from the authenticated user
    
    return this.withdrawalApprovalService.processWithdrawalApproval(
      withdrawalId,
      WithdrawalApprovalAction.REJECT,
      approverId,
      'Rejected by Finance Manager',
    );
  }
}