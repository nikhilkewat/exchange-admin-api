import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsInt, Min, IsString, IsISO8601, IsUUID, IsNumber, IsEnum, IsDateString } from 'class-validator';

export class TransactionLogsExtQueryDto {
  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Items per page (use 0 for all records)',
    example: 20,
    minimum: 0,
    default: 20,
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(0)
  @IsOptional()
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Start date (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @IsISO8601()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date (YYYY-MM-DD)',
    example: '2025-12-31',
  })
  @IsISO8601()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Filter by user ID',
    example: 'uuid-v4-string',
  })
  @IsUUID()
  @IsOptional()
  userId?: string;

  @ApiPropertyOptional({
    description: 'Filter by currency symbol',
    example: 'BTC',
  })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional({
    description: 'Filter by transaction status',
    example: 'CONFIRMED',
  })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({
    description: 'Filter by transaction type',
    example: 'DEPOSIT',
  })
  @IsString()
  @IsOptional()
  transactionType?: string;

  @ApiPropertyOptional({
    description: 'Minimum amount filter',
    example: 10000,
  })
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @IsOptional()
  minAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum amount filter',
    example: 100000,
  })
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @IsOptional()
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Filter by reference ID',
    example: 'ref-12345',
  })
  @IsString()
  @IsOptional()
  referenceId?: string;
}

export class TransactionLogExtDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier for the transaction log',
  })
  id: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID associated with the transaction',
  })
  userId: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Source wallet ID',
  })
  sourceWalletId?: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Destination wallet ID',
  })
  destinationWalletId?: string;

  @ApiProperty({
    example: '0.12345678',
    description: 'Transaction amount',
  })
  amount: number;

  @ApiProperty({
    example: 'BTC',
    description: 'Currency symbol',
  })
  currency: string;

  @ApiProperty({
    example: 'DEPOSIT',
    description: 'Type of transaction',
  })
  transactionType: string;

  @ApiProperty({
    example: 'CONFIRMED',
    description: 'Status of the transaction',
  })
  status: string;

  @ApiPropertyOptional({
    example: '0.0001',
    description: 'Transaction fee',
  })
  fee?: number;

  @ApiPropertyOptional({
    example: 'ref-12345',
    description: 'Reference ID for the transaction',
  })
  referenceId?: string;

  @ApiPropertyOptional({
    example: 'Deposit from external wallet',
    description: 'Description of the transaction',
  })
  description?: string;

  @ApiProperty({
    example: '2025-01-01T12:00:00.000Z',
    description: 'Timestamp of the transaction',
  })
  @Type(() => Date)
  timestamp: Date;
}

export class PaginatedTransactionLogsExtDto {
  @ApiProperty({
    type: [TransactionLogExtDto],
    description: 'Array of transaction logs',
  })
  data: TransactionLogExtDto[];

  @ApiProperty({
    example: 100,
    description: 'Total number of transaction logs',
  })
  total: number;

  @ApiProperty({
    example: 1,
    description: 'Current page number',
  })
  page: number;

  @ApiProperty({
    example: 20,
    description: 'Number of items per page',
  })
  limit: number;

  @ApiProperty({
    example: 5,
    description: 'Total number of pages',
  })
  totalPages: number;

  @ApiProperty({
    example: true,
    description: 'Whether there are more pages',
  })
  hasNext: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether there are previous pages',
  })
  hasPrev: boolean;
}