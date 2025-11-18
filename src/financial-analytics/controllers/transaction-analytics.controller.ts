import { Controller, Get, Query, UseGuards, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { TransactionAnalyticsService } from '../services/transaction-analytics.service';
import {
  TransactionAnalyticsQueryDto,
  DepositAnalyticsDto,
  WithdrawalAnalyticsDto,
  TradingActivityDto,
} from '../dto/transaction-analytics.dto';
import { TradingVolume24hDto } from '../dto/trading-volume.dto';

@ApiTags('Financial Analytics - Transactions')
@Controller('financial-analytics/transactions')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class TransactionAnalyticsController {
  constructor(
    private readonly transactionAnalyticsService: TransactionAnalyticsService,
  ) {}

  @Get('volume-24h')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get 24-hour trading volume',
    description:
      'Retrieve the total trading volume for the last 24 hours across all trading pairs.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '24-hour trading volume retrieved successfully',
    type: TradingVolume24hDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async get24HourTradingVolume(): Promise<TradingVolume24hDto> {
    return this.transactionAnalyticsService.get24HourTradingVolume();
  }

  @Get('deposits')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get comprehensive deposit analytics',
    description:
      'Retrieve detailed analytics about user deposits including volume, frequency, payment methods, success rates, and user segment analysis.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency symbol',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for calculations',
    example: 'USD',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (YYYY-MM-DD)',
    example: '2025-12-31',
  })
  @ApiQuery({
    name: 'userSegment',
    required: false,
    type: String,
    description: 'Filter by user verification status',
    example: 'VERIFIED',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Deposit analytics retrieved successfully',
    type: DepositAnalyticsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getDepositAnalytics(
    @Query() queryDto: TransactionAnalyticsQueryDto,
  ): Promise<DepositAnalyticsDto> {
    return this.transactionAnalyticsService.getDepositAnalytics(queryDto);
  }

  @Get('withdrawals')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get comprehensive withdrawal analytics',
    description:
      'Retrieve detailed analytics about user withdrawals including patterns, processing times, success rates, destinations, and failure analysis.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency symbol',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for calculations',
    example: 'USD',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (YYYY-MM-DD)',
    example: '2025-12-31',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by transaction status',
    example: 'SUCCESS',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Withdrawal analytics retrieved successfully',
    type: WithdrawalAnalyticsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getWithdrawalAnalytics(
    @Query() queryDto: TransactionAnalyticsQueryDto,
  ): Promise<WithdrawalAnalyticsDto> {
    return this.transactionAnalyticsService.getWithdrawalAnalytics(queryDto);
  }

  @Get('trading-activity')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get comprehensive trading activity analytics',
    description:
      'Retrieve detailed analytics about trading activity including buy/sell volumes, trading pairs preferences, fees generated, and trading patterns.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency symbol',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for calculations',
    example: 'USD',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date (YYYY-MM-DD)',
    example: '2025-12-31',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by transaction status',
    example: 'SUCCESS',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Trading activity analytics retrieved successfully',
    type: TradingActivityDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getTradingActivity(
    @Query() queryDto: TransactionAnalyticsQueryDto,
  ): Promise<TradingActivityDto> {
    return this.transactionAnalyticsService.getTradingActivity(queryDto);
  }
}
