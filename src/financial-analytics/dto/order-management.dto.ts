import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  Min,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ================ ORDER MANAGEMENT DTOs ================

/**
 * DTO for order management query parameters
 */
export class OrderManagementQueryDto {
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
    example: 'BTC/USDT',
    description: 'Filter by trading pair',
  })
  @IsOptional()
  @IsString()
  tradingPair?: string;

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
    example: 'FILLED',
    description: 'Filter by order status',
    enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELED', 'REJECTED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    example: 'LIMIT',
    description: 'Filter by order type',
    enum: ['LIMIT', 'MARKET', 'STOP_LIMIT', 'STOP_MARKET'],
  })
  @IsOptional()
  @IsString()
  orderType?: string;

  @ApiPropertyOptional({
    example: 'VERIFIED',
    description: 'Filter by user verification status',
    enum: ['VERIFIED', 'UNVERIFIED', 'PENDING'],
  })
  @IsOptional()
  @IsString()
  userSegment?: string;
}

/**
 * DTO for user order details query parameters
 */
export class UserOrderDetailsQueryDto {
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
    example: '2025-01-01',
    description: 'Start date for filtering (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2025-12-31',
    description: 'End date for filtering (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    example: 'FILLED',
    description: 'Filter by order status',
    enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELED', 'REJECTED'],
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    example: 'LIMIT',
    description: 'Filter by order type',
    enum: ['LIMIT', 'MARKET', 'STOP_LIMIT', 'STOP_MARKET'],
  })
  @IsOptional()
  @IsString()
  orderType?: string;

  @ApiPropertyOptional({
    example: 'BTC/USDT',
    description: 'Filter by trading pair',
  })
  @IsOptional()
  @IsString()
  tradingPair?: string;

  @ApiPropertyOptional({
    example: 'user@example.com',
    description: 'Filter by user email',
  })
  @IsOptional()
  @IsString()
  userEmail?: string;

  @ApiPropertyOptional({
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    description: 'Filter by user ID',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    description: 'Filter by order ID',
  })
  @IsOptional()
  @IsUUID()
  orderId?: string;
}

/**
 * Response DTO for order management analytics
 */
export class OrderManagementAnalyticsDto {
  @ApiProperty({
    example: '45,680,000.00',
    description: 'Total order volume in USD',
  })
  totalVolumeUsd: string;

  @ApiProperty({ example: 28500, description: 'Total number of orders' })
  totalOrders: number;

  @ApiProperty({ example: 1603.16, description: 'Average order size in USD' })
  averageOrderUsd: number;

  @ApiProperty({
    example: 4250,
    description: 'Number of unique users who placed orders',
  })
  uniqueUsers: number;

  @ApiProperty({ example: 89.5, description: 'Order fill rate percentage' })
  fillRate: number;

  @ApiProperty({
    example: 24.5,
    description: 'Average time to fill orders in minutes',
  })
  averageFillTimeMinutes: number;

  @ApiProperty({
    example: [
      {
        status: 'FILLED',
        count: 25000,
        volume: '40,500,000.00',
        percentage: 87.7,
      },
      {
        status: 'CANCELED',
        count: 2500,
        volume: '3,200,000.00',
        percentage: 8.8,
      },
      {
        status: 'REJECTED',
        count: 1000,
        volume: '1,980,000.00',
        percentage: 3.5,
      },
    ],
    description: 'Breakdown by order status',
    type: 'array',
  })
  byStatus: Array<{
    status: string;
    count: number;
    volume: string;
    percentage: number;
  }>;

  @ApiProperty({
    example: [
      {
        type: 'LIMIT',
        count: 18500,
        volume: '32,500,000.00',
        percentage: 64.9,
      },
      {
        type: 'MARKET',
        count: 8200,
        volume: '11,800,000.00',
        percentage: 28.8,
      },
      {
        type: 'STOP_LIMIT',
        count: 1200,
        volume: '980,000.00',
        percentage: 4.2,
      },
      {
        type: 'STOP_MARKET',
        count: 600,
        volume: '400,000.00',
        percentage: 2.1,
      },
    ],
    description: 'Breakdown by order type',
    type: 'array',
  })
  byOrderType: Array<{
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
        averagePrice: '42000.00',
      },
      {
        pair: 'ETH/USDT',
        count: 6200,
        volume: '12,400,000.00',
        averagePrice: '2500.00',
      },
      {
        pair: 'BTC/ETH',
        count: 4800,
        volume: '9,800,000.00',
        averagePrice: '16.80',
      },
    ],
    description: 'Most popular trading pairs',
    type: 'array',
  })
  topTradingPairs: Array<{
    pair: string;
    count: number;
    volume: string;
    averagePrice: string;
  }>;

  @ApiProperty({
    example: [
      { hour: '14:00', orders: 1250, volume: '2,850,000.00' },
      { hour: '15:00', orders: 1180, volume: '2,720,000.00' },
      { hour: '13:00', orders: 1150, volume: '2,680,000.00' },
    ],
    description: 'Order activity by hour of day',
    type: 'array',
  })
  hourlyActivity: Array<{
    hour: string;
    orders: number;
    volume: string;
  }>;

  @ApiProperty({
    example: [
      { date: '2025-01-15', orders: 1850, volume: '3,200,000.00' },
      { date: '2025-01-14', orders: 1720, volume: '2,950,000.00' },
    ],
    description: 'Daily order trends',
    type: 'array',
  })
  dailyTrends: Array<{
    date: string;
    orders: number;
    volume: string;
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
    description: 'Average order amounts by user segment',
    type: 'array',
  })
  byUserSegment: Array<{
    segment: string;
    averageAmount: number;
    count: number;
    volume: string;
  }>;
}

/**
 * Response DTO for user order details
 */
export class UserOrderDetailsDto {
  @ApiProperty({
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    description: 'User ID',
  })
  userId: string;

  @ApiProperty({ example: 'john.doe@example.com', description: 'User email' })
  email: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
    nullable: true,
  })
  firstName?: string | null;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
    nullable: true,
  })
  lastName?: string | null;

  @ApiProperty({
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    description: 'Order ID',
  })
  orderId: string;

  @ApiProperty({ example: 'BTC/USDT', description: 'Trading pair' })
  pair: string;

  @ApiProperty({ example: '1.5', description: 'Order amount' })
  amount: string;

  @ApiProperty({
    example: 'LIMIT',
    description: 'Order type',
    enum: ['LIMIT', 'MARKET', 'STOP_LIMIT', 'STOP_MARKET'],
  })
  orderType: string;

  @ApiProperty({
    example: 'FILLED',
    description: 'Order status',
    enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELED', 'REJECTED'],
  })
  status: string;

  @ApiProperty({ example: '42000.00', description: 'Order price' })
  price: string;

  @ApiProperty({
    example: '2025-01-15T10:30:00Z',
    description: 'Time when order was placed',
  })
  timePlaced: Date;

  @ApiProperty({
    example: '2025-01-15T10:35:00Z',
    description: 'Time when order was last updated',
    nullable: true,
  })
  timeUpdated?: Date | null;
}

/**
 * Paginated response for user order details
 */
export class PaginatedUserOrderDetailsDto {
  @ApiProperty({
    type: [UserOrderDetailsDto],
    description: 'List of user order details',
  })
  data: UserOrderDetailsDto[];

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

/**
 * Paginated response for order management analytics
 */
export class PaginatedOrderManagementAnalyticsDto {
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
