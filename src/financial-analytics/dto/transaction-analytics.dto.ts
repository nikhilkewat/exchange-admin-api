import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ================ TRANSACTION ANALYTICS DTOs ================

/**
 * DTO for transaction analytics query parameters
 */
export class TransactionAnalyticsQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number', minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 20,
    description: 'Items per page (use 0 for all records)',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  limit?: number = 20;

  @ApiPropertyOptional({
    example: 'BTC',
    description: 'Filter by cryptocurrency symbol',
  })
  @IsOptional()
  @IsString()
  coinSymbol?: string;

  @ApiPropertyOptional({
    example: 'USD',
    description: 'Currency for calculations',
  })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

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
    example: 'SUCCESS',
    description: 'Filter by transaction status',
    enum: ['SUCCESS', 'PENDING', 'FAILED', 'CANCELLED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    example: 'VERIFIED',
    description: 'Filter by user verification status',
    enum: ['VERIFIED', 'UNVERIFIED', 'PENDING'],
  })
  @IsOptional()
  @IsString()
  userSegment?: string;
}

// ================ DEPOSIT ANALYTICS DTOs ================

/**
 * Response DTO for deposit analytics
 */
export class DepositAnalyticsDto {
  @ApiProperty({
    example: '15,750,000.00',
    description: 'Total deposit volume in USD',
  })
  totalVolumeUsd: string;

  @ApiProperty({ example: 12500, description: 'Total number of deposits' })
  totalDeposits: number;

  @ApiProperty({
    example: 1260.5,
    description: 'Average deposit amount in USD',
  })
  averageDepositUsd: number;

  @ApiProperty({ example: 3420, description: 'Number of unique depositors' })
  uniqueDepositors: number;

  @ApiProperty({ example: 95.8, description: 'Success rate percentage' })
  successRate: number;

  @ApiProperty({
    example: 98.2,
    description: 'Success rate percentage in last 24 hours',
  })
  successRateLast24h: number;

  @ApiProperty({
    example: [
      {
        method: 'BANK_TRANSFER',
        count: 8500,
        volume: '12,500,000.00',
        percentage: 68.5,
      },
      {
        method: 'CREDIT_CARD',
        count: 3200,
        volume: '2,800,000.00',
        percentage: 25.6,
      },
      {
        method: 'CRYPTO_TRANSFER',
        count: 800,
        volume: '450,000.00',
        percentage: 5.9,
      },
    ],
    description: 'Breakdown by payment method',
    type: 'array',
  })
  byPaymentMethod: Array<{
    method: string;
    count: number;
    volume: string;
    percentage: number;
  }>;

  @ApiProperty({
    example: [
      {
        segment: 'VERIFIED',
        averageAmount: 1850.75,
        count: 9500,
        volume: '17,581,625.00',
      },
      {
        segment: 'UNVERIFIED',
        averageAmount: 245.3,
        count: 3000,
        volume: '735,900.00',
      },
    ],
    description: 'Average deposit amounts by user segment',
    type: 'array',
  })
  byUserSegment: Array<{
    segment: string;
    averageAmount: number;
    count: number;
    volume: string;
  }>;

  @ApiProperty({
    example: [
      {
        date: '2025-01-15',
        deposits: 450,
        volume: '680,500.00',
        successRate: 96.2,
      },
      {
        date: '2025-01-14',
        deposits: 420,
        volume: '650,200.00',
        successRate: 94.8,
      },
    ],
    description: 'Daily deposit trends',
    type: 'array',
  })
  dailyTrends: Array<{
    date: string;
    deposits: number;
    volume: string;
    successRate: number;
  }>;
}

// ================ WITHDRAWAL ANALYTICS DTOs ================

/**
 * Response DTO for withdrawal analytics
 */
export class WithdrawalAnalyticsDto {
  @ApiProperty({
    example: '8,920,000.00',
    description: 'Total withdrawal volume in USD',
  })
  totalVolumeUsd: string;

  @ApiProperty({ example: 7800, description: 'Total number of withdrawals' })
  totalWithdrawals: number;

  @ApiProperty({
    example: 1144.87,
    description: 'Average withdrawal amount in USD',
  })
  averageWithdrawalUsd: number;

  @ApiProperty({
    example: 2890,
    description: 'Number of unique users who withdrew',
  })
  uniqueWithdrawers: number;

  @ApiProperty({ example: 92.5, description: 'Success rate percentage' })
  successRate: number;

  @ApiProperty({
    example: 24.5,
    description: 'Average processing time in hours',
  })
  averageProcessingTimeHours: number;

  @ApiProperty({
    example: [
      {
        destination: 'EXTERNAL_WALLET',
        count: 4200,
        volume: '5,580,000.00',
        percentage: 53.8,
      },
      {
        destination: 'BANK_ACCOUNT',
        count: 2800,
        volume: '2,940,000.00',
        percentage: 35.9,
      },
      {
        destination: 'EXCHANGE_TRANSFER',
        count: 800,
        volume: '400,000.00',
        percentage: 10.3,
      },
    ],
    description: 'Breakdown by withdrawal destination',
    type: 'array',
  })
  byDestination: Array<{
    destination: string;
    count: number;
    volume: string;
    percentage: number;
  }>;

  @ApiProperty({
    example: [
      { timeRange: '< 1 hour', count: 3200, percentage: 41.0 },
      { timeRange: '1-6 hours', count: 2800, percentage: 35.9 },
      { timeRange: '6-24 hours', count: 1400, percentage: 17.9 },
      { timeRange: '> 24 hours', count: 400, percentage: 5.2 },
    ],
    description: 'Processing time distribution',
    type: 'array',
  })
  processingTimeDistribution: Array<{
    timeRange: string;
    count: number;
    percentage: number;
  }>;

  @ApiProperty({
    example: [
      { reason: 'INSUFFICIENT_BALANCE', count: 320, percentage: 52.4 },
      { reason: 'VERIFICATION_REQUIRED', count: 180, percentage: 29.5 },
      { reason: 'DAILY_LIMIT_EXCEEDED', count: 75, percentage: 12.3 },
      { reason: 'TECHNICAL_ERROR', count: 35, percentage: 5.8 },
    ],
    description: 'Failed withdrawal analysis',
    type: 'array',
  })
  failureAnalysis: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
}

// ================ TRADING ACTIVITY DTOs ================

/**
 * Response DTO for trading activity analytics
 */
export class TradingActivityDto {
  @ApiProperty({
    example: '45,680,000.00',
    description: 'Total trading volume in USD',
  })
  totalVolumeUsd: string;

  @ApiProperty({ example: 28500, description: 'Total number of trades' })
  totalTrades: number;

  @ApiProperty({ example: 1603.16, description: 'Average trade size in USD' })
  averageTradeUsd: number;

  @ApiProperty({ example: 4250, description: 'Number of unique traders' })
  uniqueTraders: number;

  @ApiProperty({
    example: '125,680.50',
    description: 'Total fees generated in USD',
  })
  totalFeesUsd: string;

  @ApiProperty({ example: 0.275, description: 'Average fee percentage' })
  averageFeePercentage: number;

  @ApiProperty({
    example: [
      { type: 'BUY', count: 16200, volume: '26,800,000.00', percentage: 56.8 },
      { type: 'SELL', count: 12300, volume: '18,880,000.00', percentage: 43.2 },
    ],
    description: 'Buy vs Sell transaction breakdown',
    type: 'array',
  })
  buySellBreakdown: Array<{
    type: string;
    count: number;
    volume: string;
    percentage: number;
  }>;

  @ApiProperty({
    example: [
      {
        pair: 'BTC/USDT',
        count: 8500,
        volume: '18,500,000.00',
        fees: '51,000.00',
      },
      {
        pair: 'ETH/USDT',
        count: 6200,
        volume: '12,400,000.00',
        fees: '34,200.00',
      },
      {
        pair: 'BTC/ETH',
        count: 4800,
        volume: '9,800,000.00',
        fees: '27,100.00',
      },
    ],
    description: 'Most popular trading pairs',
    type: 'array',
  })
  topTradingPairs: Array<{
    pair: string;
    count: number;
    volume: string;
    fees: string;
  }>;

  @ApiProperty({
    example: [
      { hour: '14:00', trades: 1250, volume: '2,850,000.00' },
      { hour: '15:00', trades: 1180, volume: '2,720,000.00' },
      { hour: '13:00', trades: 1150, volume: '2,680,000.00' },
    ],
    description: 'Trading activity by hour of day',
    type: 'array',
  })
  hourlyActivity: Array<{
    hour: string;
    trades: number;
    volume: string;
  }>;

  @ApiProperty({
    example: [
      {
        date: '2025-01-15',
        trades: 1850,
        volume: '3,200,000.00',
        fees: '8,800.00',
      },
      {
        date: '2025-01-14',
        trades: 1720,
        volume: '2,950,000.00',
        fees: '8,125.00',
      },
    ],
    description: 'Daily trading trends',
    type: 'array',
  })
  dailyTrends: Array<{
    date: string;
    trades: number;
    volume: string;
    fees: string;
  }>;
}

/**
 * Paginated response for transaction analytics
 */
export class PaginatedTransactionAnalyticsDto {
  @ApiProperty({ description: 'Analytics data' })
  data: any;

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
