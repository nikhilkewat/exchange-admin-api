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
import { RevenueAnalyticsService } from '../services/revenue-analytics.service';
import {
  RevenueAnalyticsQueryDto,
  RevenueAnalyticsDto,
} from '../dto/revenue-analytics.dto';

@ApiTags('Financial Analytics - Revenue')
@Controller('financial-analytics/revenue')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class RevenueAnalyticsController {
  constructor(
    private readonly revenueAnalyticsService: RevenueAnalyticsService,
  ) {}

  @Get('overview')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get revenue analytics overview',
    description:
      'Retrieve comprehensive analytics about trading fees, withdrawal fees, and other revenue streams with date-range filtering and trend analysis.',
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
    name: 'timeRange',
    required: false,
    type: String,
    description: 'Time range for grouping data (daily, weekly, monthly)',
    example: 'daily',
  })
  @ApiQuery({
    name: 'tradingPair',
    required: false,
    type: String,
    description: 'Filter by trading pair',
    example: 'BTC/USDT',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'hideZeroActivity',
    required: false,
    type: Boolean,
    description: 'Hide trading pairs and coins with no trade activity',
    example: true,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Revenue analytics retrieved successfully',
    type: RevenueAnalyticsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getRevenueAnalytics(
    @Query() queryDto: RevenueAnalyticsQueryDto,
  ): Promise<RevenueAnalyticsDto> {
    return this.revenueAnalyticsService.getRevenueAnalytics(queryDto);
  }

  @Get('detailed')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get detailed revenue breakdown',
    description:
      'Retrieve detailed breakdown of all revenue-generating transactions including trading fees, withdrawal fees, and other revenue streams.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (use 0 for all records)',
    example: 20,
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
    name: 'revenueType',
    required: false,
    type: String,
    description: 'Filter by revenue type',
    example: 'TRADING_FEE',
  })
  @ApiQuery({
    name: 'tradingPair',
    required: false,
    type: String,
    description: 'Filter by trading pair',
    example: 'BTC/USDT',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency',
    example: 'BTC',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Detailed revenue breakdown retrieved successfully',
    type: RevenueAnalyticsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getDetailedRevenue(
    @Query() queryDto: RevenueAnalyticsQueryDto,
  ): Promise<RevenueAnalyticsDto> {
    // This would return detailed transaction-level data
    // For now, we'll return the same overview data
    return this.revenueAnalyticsService.getRevenueAnalytics(queryDto);
  }
}