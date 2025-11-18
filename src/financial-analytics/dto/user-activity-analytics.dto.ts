import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ================ USER ACTIVITY ANALYTICS DTOs ================

/**
 * DTO for user activity analytics query parameters
 */
export class UserActivityAnalyticsQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number', minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 50,
    description: 'Items per page (use 0 for all records)',
    minimum: 0,
    maximum: 500,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  limit?: number = 50;

  @ApiPropertyOptional({
    example: '2025-01-10',
    description: 'Start date for analytics (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2025-01-17',
    description: 'End date for analytics (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

/**
 * Response DTO for individual active user details
 */
export class ActiveUserDetailsDto {
  @ApiProperty({
    example: 'uuid-string',
    description: 'User unique identifier',
  })
  userId: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  email: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
    nullable: true,
  })
  firstName: string | null;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
    nullable: true,
  })
  lastName: string | null;

  @ApiProperty({ example: 25, description: 'Total number of orders placed' })
  totalOrders: number;

  @ApiProperty({
    example: '1250.75000000',
    description: 'Total trading volume',
  })
  totalVolume: string;

  @ApiProperty({
    example: 3,
    description: 'Number of unique trading markets used',
  })
  uniqueMarkets: number;

  @ApiProperty({
    example: '2025-01-15T10:30:00.000Z',
    description: 'Timestamp of first order',
  })
  firstOrderAt: Date;

  @ApiProperty({
    example: '2025-01-17T16:45:00.000Z',
    description: 'Timestamp of last order',
  })
  lastOrderAt: Date;

  @ApiProperty({
    example: '2025-01-10T09:00:00.000Z',
    description: 'Account creation timestamp',
    nullable: true,
  })
  accountCreatedAt: Date | null;

  @ApiProperty({ example: 'APPROVED', description: 'User verification status' })
  isVerified: string;
}

/**
 * Response DTO for activity summary metrics
 */
export class ActivitySummaryDto {
  @ApiProperty({
    example: 1250,
    description: 'Unique active users in last 24 hours',
  })
  uniqueActiveUsersLast24h: number;

  @ApiProperty({
    example: 3750,
    description: 'Unique active users in last week',
  })
  uniqueActiveUsersLastWeek: number;

  @ApiProperty({ example: 5200, description: 'Total orders in last 24 hours' })
  totalOrdersLast24h: number;

  @ApiProperty({ example: 18500, description: 'Total orders in last week' })
  totalOrdersLastWeek: number;

  @ApiProperty({
    example: 4.16,
    description: 'Average orders per user in last 24 hours',
  })
  averageOrdersPerUserLast24h: number;

  @ApiProperty({
    example: 4.93,
    description: 'Average orders per user in last week',
  })
  averageOrdersPerUserLastWeek: number;

  @ApiProperty({
    example: 12.5,
    description:
      'Growth rate for last 24 hours compared to previous 24 hours (%)',
  })
  growthRateLast24h: number;

  @ApiProperty({
    example: 8.3,
    description: 'Growth rate for last week compared to previous week (%)',
  })
  growthRateLastWeek: number;
}

/**
 * Response DTO for hourly activity breakdown
 */
export class HourlyActivityDto {
  @ApiProperty({ example: '2025-01-17 14:00', description: 'Hour timestamp' })
  hour: string;

  @ApiProperty({
    example: 125,
    description: 'Unique users active in this hour',
  })
  uniqueUsers: number;

  @ApiProperty({
    example: 450,
    description: 'Total orders placed in this hour',
  })
  totalOrders: number;
}

/**
 * Response DTO for daily activity breakdown
 */
export class DailyActivityDto {
  @ApiProperty({ example: '2025-01-17', description: 'Date' })
  date: string;

  @ApiProperty({
    example: 850,
    description: 'Unique users active on this date',
  })
  uniqueUsers: number;

  @ApiProperty({
    example: 2750,
    description: 'Total orders placed on this date',
  })
  totalOrders: number;
}

/**
 * Response DTO for last 24 hours activity details
 */
export class Last24HoursActivityDto {
  @ApiProperty({
    example: 1250,
    description: 'Unique active users in last 24 hours',
  })
  uniqueActiveUsers: number;

  @ApiProperty({ example: 5200, description: 'Total orders in last 24 hours' })
  totalOrders: number;

  @ApiProperty({
    example: 4.16,
    description: 'Average orders per user in last 24 hours',
  })
  averageOrdersPerUser: number;

  @ApiProperty({
    description: 'Top active users in last 24 hours',
    type: [ActiveUserDetailsDto],
  })
  topActiveUsers: ActiveUserDetailsDto[];

  @ApiProperty({
    description: 'Hourly breakdown of activity',
    type: [HourlyActivityDto],
  })
  hourlyBreakdown: HourlyActivityDto[];
}

/**
 * Response DTO for last week activity details
 */
export class LastWeekActivityDto {
  @ApiProperty({
    example: 3750,
    description: 'Unique active users in last week',
  })
  uniqueActiveUsers: number;

  @ApiProperty({ example: 18500, description: 'Total orders in last week' })
  totalOrders: number;

  @ApiProperty({
    example: 4.93,
    description: 'Average orders per user in last week',
  })
  averageOrdersPerUser: number;

  @ApiProperty({
    description: 'Top active users in last week',
    type: [ActiveUserDetailsDto],
  })
  topActiveUsers: ActiveUserDetailsDto[];

  @ApiProperty({
    description: 'Daily breakdown of activity',
    type: [DailyActivityDto],
  })
  dailyBreakdown: DailyActivityDto[];
}

/**
 * Main response DTO for user activity summary
 */
export class UserActivitySummaryDto {
  @ApiProperty({
    description: 'Overall activity summary and growth metrics',
    type: ActivitySummaryDto,
  })
  summary: ActivitySummaryDto;

  @ApiProperty({
    description: 'Detailed activity data for last 24 hours',
    type: Last24HoursActivityDto,
  })
  last24Hours: Last24HoursActivityDto;

  @ApiProperty({
    description: 'Detailed activity data for last week',
    type: LastWeekActivityDto,
  })
  lastWeek: LastWeekActivityDto;
}

/**
 * Response DTO for custom date range user activity
 */
export class UserActivityDetailsDto {
  @ApiProperty({
    example: 2150,
    description: 'Unique active users in the specified date range',
  })
  uniqueActiveUsers: number;

  @ApiProperty({
    example: 8750,
    description: 'Total orders in the specified date range',
  })
  totalOrders: number;

  @ApiProperty({
    example: 4.07,
    description: 'Average orders per user in the specified date range',
  })
  averageOrdersPerUser: number;

  @ApiProperty({
    description: 'Top active users in the specified date range',
    type: [ActiveUserDetailsDto],
  })
  topActiveUsers: ActiveUserDetailsDto[];

  @ApiProperty({
    description: 'Date range for the analytics',
    example: {
      startDate: '2025-01-10T00:00:00.000Z',
      endDate: '2025-01-17T23:59:59.999Z',
    },
  })
  dateRange: {
    startDate: string;
    endDate: string;
  };
}
