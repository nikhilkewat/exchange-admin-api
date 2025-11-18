import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

// ================ TRANSACTION LOG DTOs ================

/**
 * DTO for transaction logs query parameters
 */
export class TransactionLogsQueryDto {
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
    example: 'uuid-v4-string',
    description: 'Filter by user ID',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({
    example: 'BTC',
    description: 'Filter by cryptocurrency symbol',
  })
  @IsOptional()
  @IsString()
  asset?: string;

  @ApiPropertyOptional({
    example: 'CONFIRMED',
    description: 'Filter by transaction status',
    enum: ['PENDING', 'REQUIRES_APPROVAL', 'PROCESSING', 'CONFIRMED', 'FAILED','COMPLETED', 'PARTIAL', 'REJECTED'],
  })
  @IsOptional()
  @IsEnum(['PENDING', 'REQUIRES_APPROVAL', 'PROCESSING', 'CONFIRMED', 'FAILED' , 'COMPLETED', 'PARTIAL', 'REJECTED'])
  status?: string;

  @ApiPropertyOptional({
    example: 10000,
    description: 'Minimum amount filter',
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  minAmount?: number;

  @ApiPropertyOptional({
    example: 100000,
    description: 'Maximum amount filter',
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  maxAmount?: number;

  @ApiPropertyOptional({
    example: 'deposits',
    description: 'Filter by transaction type',
    enum: ['deposits', 'withdrawals'],
  })
  @IsOptional()
  @IsEnum(['deposits', 'withdrawals'])
  type?: string;
}

/**
 * Response DTO for deposit log entry
 */
export class DepositLogDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Transaction unique identifier',
  })
  id: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Transaction timestamp',
  })
  timestamp: Date;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID (link to User Detail Page)',
  })
  userId: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Username of the user who made the deposit',
  })
  username: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'Email of the user who made the deposit',
  })
  email: string;

  @ApiProperty({
    example: '+1234567890',
    description: 'Phone number of the user who made the deposit',
  })
  phone: string;

  @ApiProperty({
    example: 'BTC',
    description: 'Cryptocurrency asset',
  })
  asset: string;

  @ApiProperty({
    example: 1.5,
    description: 'Transaction amount',
  })
  amount: number;

  @ApiProperty({
    example: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    description: 'Source address',
  })
  fromAddress: string;

  @ApiProperty({
    example: '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
    description: 'Destination address',
  })
  toAddress: string;

  @ApiProperty({
    example: 'a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Transaction hash (link to block explorer)',
  })
  transactionHash: string;

  @ApiProperty({
    example: 'https://blockstream.info/tx/a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Full URL to view transaction on blockchain explorer',
  })
  transactionExplorerUrl: string;

  @ApiProperty({
    example: 'CONFIRMED',
    description: 'Transaction status (color-coded)',
    enum: ['PENDING', 'REQUIRES_APPROVAL', 'PROCESSING', 'CONFIRMED', 'FAILED', 'COMPLETED', 'PARTIAL', 'REJECTED'],
  })
  status: string;
}

/**
 * Response DTO for withdrawal log entry
 */
export class WithdrawalLogDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Transaction unique identifier',
  })
  id: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Transaction timestamp',
  })
  timestamp: Date;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID (link to User Detail Page)',
  })
  userId: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Username of the user who made the withdrawal',
  })
  username: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'Email of the user who made the withdrawal',
  })
  email: string;

  @ApiProperty({
    example: '+1234567890',
    description: 'Phone number of the user who made the withdrawal',
  })
  phone: string;

  @ApiProperty({
    example: 'BTC',
    description: 'Cryptocurrency asset',
  })
  asset: string;

  @ApiProperty({
    example: 1.5,
    description: 'Transaction amount',
  })
  amount: number;

  @ApiProperty({
    example: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    description: 'Source address',
  })
  fromAddress: string;

  @ApiProperty({
    example: '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
    description: 'Destination address',
  })
  toAddress: string;

  @ApiProperty({
    example: 'a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Transaction hash (link to block explorer)',
  })
  transactionHash: string;

  @ApiProperty({
    example: 'https://blockstream.info/tx/a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Full URL to view transaction on blockchain explorer',
  })
  transactionExplorerUrl: string;

  @ApiProperty({
    example: 'CONFIRMED',
    description: 'Transaction status (color-coded)',
    enum: ['PENDING', 'REQUIRES_APPROVAL', 'PROCESSING', 'CONFIRMED', 'FAILED', 'COMPLETED', 'PARTIAL', 'REJECTED'],
  })
  status: string;
}

/**
 * Paginated response DTO for deposit logs
 */
export class PaginatedDepositLogsDto {
  @ApiProperty({
    type: [DepositLogDto],
    description: 'List of deposit log entries',
  })
  data: DepositLogDto[];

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
 * Paginated response DTO for withdrawal logs
 */
export class PaginatedWithdrawalLogsDto {
  @ApiProperty({
    type: [WithdrawalLogDto],
    description: 'List of withdrawal log entries',
  })
  data: WithdrawalLogDto[];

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
 * Response DTO for CSV export
 */
export class CsvExportDto {
  @ApiProperty({
    example: 'deposit_logs_2025-01-16.csv',
    description: 'Name of the exported CSV file',
  })
  filename: string;

  @ApiProperty({
    example: 'data:text/csv;base64,UEsDBAoAAAAAALJdHFYAAAAA...',
    description: 'Base64 encoded CSV content',
  })
  content: string;
}