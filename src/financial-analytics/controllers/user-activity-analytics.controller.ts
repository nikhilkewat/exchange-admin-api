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
import { UserActivityAnalyticsService } from '../services/user-activity-analytics.service';
import {
  UserActivityAnalyticsQueryDto,
  UserActivitySummaryDto,
  UserActivityDetailsDto,
} from '../dto/user-activity-analytics.dto';

@ApiTags('Financial Analytics - User Activity')
@Controller('financial-analytics/user-activity')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class UserActivityAnalyticsController {
  constructor(
    private readonly userActivityAnalyticsService: UserActivityAnalyticsService,
  ) {}

  /**
   * Get comprehensive user activity summary for last 24 hours and last week
   * @param queryDto Query parameters for user activity analytics
   * @returns Comprehensive user activity analytics including unique users, orders, and growth metrics
   */
  @Get('summary')
  @ApiOperation({
    summary: 'Get user activity summary for last 24 hours and last week',
    description: `
      Provides comprehensive user activity analytics based on orders data including:
      - Unique active users for last 24 hours and last week
      - Total orders and average orders per user
      - Growth rates compared to previous periods
      - Top active users with detailed information
      - Hourly breakdown for last 24 hours
      - Daily breakdown for last week
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'User activity summary retrieved successfully',
    type: UserActivitySummaryDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions for financial analytics',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUserActivitySummary(
    @Query() queryDto: UserActivityAnalyticsQueryDto,
  ): Promise<UserActivitySummaryDto> {
    return this.userActivityAnalyticsService.getUserActivitySummary(queryDto);
  }

  /**
   * Get user activity analytics for a custom date range
   * @param queryDto Query parameters including date range and pagination
   * @returns User activity details for the specified date range
   */
  @Get('custom-range')
  @ApiOperation({
    summary: 'Get user activity analytics for custom date range',
    description: `
      Provides user activity analytics for a specified date range including:
      - Unique active users count
      - Total orders and average orders per user
      - Top active users with detailed profiles
      - Custom date range specification
      
      If no date range is provided, defaults to last 7 days.
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'User activity details retrieved successfully',
    type: UserActivityDetailsDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions for financial analytics',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid date format or parameters',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUserActivityWithDateRange(
    @Query() queryDto: UserActivityAnalyticsQueryDto,
  ): Promise<UserActivityDetailsDto> {
    return this.userActivityAnalyticsService.getUserActivityWithDateRange(
      queryDto,
    );
  }

  /**
   * Get unique active users count for last 24 hours
   * @returns Simple count of unique active users in last 24 hours
   */
  @Get('unique-users/last-24h')
  @ApiOperation({
    summary: 'Get unique active users count for last 24 hours',
    description:
      'Returns the count of unique users who placed at least one order in the last 24 hours.',
  })
  @ApiResponse({
    status: 200,
    description: 'Unique users count retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        uniqueActiveUsers: {
          type: 'number',
          example: 1250,
          description: 'Number of unique active users in last 24 hours',
        },
        timeRange: {
          type: 'string',
          example: 'Last 24 Hours',
          description: 'Time range description',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions for financial analytics',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUniqueUsersLast24h(): Promise<{
    uniqueActiveUsers: number;
    timeRange: string;
  }> {
    const summary =
      await this.userActivityAnalyticsService.getUserActivitySummary({});
    return {
      uniqueActiveUsers: summary.summary.uniqueActiveUsersLast24h,
      timeRange: 'Last 24 Hours',
    };
  }

  /**
   * Get unique active users count for last week
   * @returns Simple count of unique active users in last week
   */
  @Get('unique-users/last-week')
  @ApiOperation({
    summary: 'Get unique active users count for last week',
    description:
      'Returns the count of unique users who placed at least one order in the last week.',
  })
  @ApiResponse({
    status: 200,
    description: 'Unique users count retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        uniqueActiveUsers: {
          type: 'number',
          example: 3750,
          description: 'Number of unique active users in last week',
        },
        timeRange: {
          type: 'string',
          example: 'Last 7 Days',
          description: 'Time range description',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions for financial analytics',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUniqueUsersLastWeek(): Promise<{
    uniqueActiveUsers: number;
    timeRange: string;
  }> {
    const summary =
      await this.userActivityAnalyticsService.getUserActivitySummary({});
    return {
      uniqueActiveUsers: summary.summary.uniqueActiveUsersLastWeek,
      timeRange: 'Last 7 Days',
    };
  }
}
