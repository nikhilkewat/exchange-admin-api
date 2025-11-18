import {
  IsString,
  IsOptional,
  IsDateString,
  IsEnum,
  IsNumber,
  Min,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum TimeRange {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

/**
 * DTO for revenue analytics query parameters
 */
export class RevenueAnalyticsQueryDto {
  @ApiPropertyOptional({
    example: '2025-01-01',
    description: 'Start date for analytics (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2025-12-31',
    description: 'End date for analytics (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    example: 'daily',
    description: 'Time range for grouping data',
    enum: TimeRange,
  })
  @IsOptional()
  @IsEnum(TimeRange)
  timeRange?: TimeRange;

  @ApiPropertyOptional({
    example: 'BTC/USDT',
    description: 'Filter by trading pair',
  })
  @IsOptional()
  @IsString()
  tradingPair?: string;

  @ApiPropertyOptional({
    example: 'BTC',
    description: 'Filter by cryptocurrency',
  })
  @IsOptional()
  @IsString()
  coinSymbol?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Hide trading pairs and coins with no trade activity',
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  hideZeroActivity?: boolean;
}

/**
 * Response DTO for revenue analytics
 */
export class RevenueAnalyticsDto {
    @ApiProperty({
    example: '1',
    description: 'Total Assets',
  })
  assets: number;

  @ApiProperty({
    example: '125,000.00',
    description: 'Total revenue generated',
  })
  totalRevenueUsd: string;

  @ApiProperty({
    example: '85,500.00',
    description: 'Total trading fees collected',
  })
  tradingFeesUsd: string;

  @ApiProperty({
    example: '22,750.00',
    description: 'Total withdrawal fees collected',
  })
  withdrawalFeesUsd: string;

  @ApiProperty({
    example: '16,750.00',
    description: 'Other revenue streams',
  })
  otherRevenueUsd: string;

  @ApiProperty({
    example: 28500,
    description: 'Total number of fee-generating transactions',
  })
  totalTransactions: number;

  @ApiProperty({
    example: 1850.75,
    description: 'Average revenue per transaction in USD',
  })
  averageRevenuePerTransactionUsd: number;

  @ApiProperty({
    example: [
      {
        source: 'TRADING_FEES',
        amount: '85,500.00',
        percentage: 68.4,
      },
      {
        source: 'WITHDRAWAL_FEES',
        amount: '22,750.00',
        percentage: 18.2,
      },
      {
        source: 'OTHER',
        amount: '16,750.00',
        percentage: 13.4,
      },
    ],
    description: 'Breakdown by revenue source',
    type: 'array',
  })
  bySource: Array<{
    source: string;
    amount: string;
    percentage: number;
  }>;

  @ApiProperty({
    example: [
      {
        pair: 'BTC/USDT',
        fees: '42,500.00',
        volume: '17,000,000.00',
        feeRate: 0.25,
      },
      {
        pair: 'ETH/USDT',
        fees: '28,200.00',
        volume: '11,280,000.00',
        feeRate: 0.25,
      },
    ],
    description: 'Breakdown by trading pair',
    type: 'array',
  })
  byTradingPair: Array<{
    pair: string;
    fees: string;
    volume: string;
    feeRate: number;
  }>;

  @ApiProperty({
    example: [
      {
        coin: 'BTC',
        fees: '12,500.00',
        count: 850,
      },
      {
        coin: 'ETH',
        fees: '7,250.00',
        count: 1200,
      },
    ],
    description: 'Breakdown by cryptocurrency',
    type: 'array',
  })
  byCryptocurrency: Array<{
    coin: string;
    fees: string;
    count: number;
  }>;

  @ApiProperty({
    example: [
      { date: '2025-01-15', revenue: '18,500.00' },
      { date: '2025-01-14', revenue: '17,200.00' },
    ],
    description: 'Daily revenue trends',
    type: 'array',
  })
  dailyTrends: Array<{
    date: string;
    revenue: string;
  }>;

  @ApiProperty({
    example: [
      { week: '2025-W03', revenue: '125,000.00' },
      { week: '2025-W02', revenue: '118,500.00' },
    ],
    description: 'Weekly revenue trends',
    type: 'array',
  })
  weeklyTrends: Array<{
    week: string;
    revenue: string;
  }>;

  @ApiProperty({
    example: [
      { month: '2025-01', revenue: '525,000.00' },
      { month: '2024-12', revenue: '485,750.00' },
    ],
    description: 'Monthly revenue trends',
    type: 'array',
  })
  monthlyTrends: Array<{
    month: string;
    revenue: string;
  }>;

  @ApiProperty({
    example: [
      {
        segment: 'VERIFIED',
        revenue: '105,000.00',
        count: 22500,
      },
      {
        segment: 'UNVERIFIED',
        revenue: '20,000.00',
        count: 6000,
      },
    ],
    description: 'Revenue by user verification status',
    type: 'array',
  })
  byUserSegment: Array<{
    segment: string;
    revenue: string;
    count: number;
  }>;
}

/**
 * Response DTO for detailed revenue breakdown
 */
export class DetailedRevenueDto {
  @ApiProperty({
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    description: 'Transaction ID',
  })
  transactionId: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email',
  })
  userEmail: string;

  @ApiProperty({
    example: 'BTC/USDT',
    description: 'Trading pair (if applicable)',
  })
  tradingPair?: string;

  @ApiProperty({
    example: 'BTC',
    description: 'Cryptocurrency involved',
  })
  coinSymbol: string;

  @ApiProperty({
    example: 'TRADING_FEE',
    description: 'Type of revenue',
    enum: ['TRADING_FEE', 'WITHDRAWAL_FEE', 'DEPOSIT_FEE', 'OTHER'],
  })
  revenueType: string;

  @ApiProperty({
    example: '25.00',
    description: 'Revenue amount in USD',
  })
  amountUsd: string;

  @ApiProperty({
    example: '0.0025',
    description: 'Fee rate (if applicable)',
  })
  feeRate?: string;

  @ApiProperty({
    example: '2025-01-15T10:30:00Z',
    description: 'Timestamp of the transaction',
  })
  timestamp: Date;
}

/**
 * Paginated response for detailed revenue breakdown
 */
export class PaginatedDetailedRevenueDto {
  @ApiProperty({
    type: [DetailedRevenueDto],
    description: 'List of detailed revenue records',
  })
  data: DetailedRevenueDto[];

  @ApiProperty({ example: 1500, description: 'Total number of records' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 20, description: 'Items per page' })
  limit: number;

  @ApiProperty({ example: 75, description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ example: true, description: 'Whether there is a next page' })
  hasNext: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether there is a previous page',
  })
  hasPrev: boolean;
}