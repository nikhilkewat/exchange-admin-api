import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

// ================ FINANCIAL ANALYTICS DTOs ================

/**
 * DTO for wallet analytics query parameters
 */
export class WalletAnalyticsQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number', minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 20,
    description: 'Items per page. Use 0 to get ALL records',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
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
    description: 'Currency for balance calculations',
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
}

/**
 * DTO for high-value users filter
 */
export class HighValueUsersQueryDto {
  @ApiPropertyOptional({
    example: 10000,
    description: 'Minimum balance threshold for high-value users',
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  minBalance?: number = 10000;

  @ApiPropertyOptional({
    example: 'USD',
    description: 'Currency for balance calculations',
  })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @ApiPropertyOptional({ example: 1, description: 'Page number', minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 50,
    description: 'Items per page (use 0 for all records)',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  limit?: number = 50;
}

/**
 * Response DTO for wallet creation analytics
 */
export class WalletCreationAnalyticsDto {
  @ApiProperty({
    example: 15000,
    description: 'Total number of wallets created',
  })
  totalWallets: number;

  @ApiProperty({
    example: 5000,
    description: 'Total number of users with wallets',
  })
  totalUsersWithWallets: number;

  @ApiProperty({ example: 3.2, description: 'Average wallets per user' })
  averageWalletsPerUser: number;

  @ApiProperty({
    example: 850,
    description: 'New wallets created in last 24 hours',
  })
  walletsLast24h: number;

  @ApiProperty({
    example: 5200,
    description: 'New wallets created in last 7 days',
  })
  walletsLast7Days: number;

  @ApiProperty({
    example: 22500,
    description: 'New wallets created in last 30 days',
  })
  walletsLast30Days: number;

  @ApiProperty({
    example: [
      { coinSymbol: 'BTC', walletCount: 4500 },
      { coinSymbol: 'ETH', walletCount: 3800 },
      { coinSymbol: 'USDT', walletCount: 6700 },
    ],
    description: 'Breakdown by cryptocurrency',
    type: 'array',
  })
  byCryptocurrency: Array<{ coinSymbol: string; walletCount: number }>;
}

/**
 * Response DTO for balance analytics
 */
export class BalanceAnalyticsDto {
  @ApiProperty({ example: 'BTC', description: 'Cryptocurrency symbol' })
  coinSymbol: string;

  @ApiProperty({ example: 'Bitcoin', description: 'Cryptocurrency name' })
  coinName: string;

  @ApiProperty({
    example: '1,250.75',
    description: 'Total balance across all users',
  })
  totalBalance: string;

  @ApiProperty({
    example: '75,500,000.00',
    description: 'Total balance in USD equivalent',
  })
  totalBalanceUsd: string;

  @ApiProperty({
    example: 4500,
    description: 'Number of users holding this cryptocurrency',
  })
  holdersCount: number;

  @ApiProperty({ example: '275.50', description: 'Average balance per holder' })
  averageBalance: string;

  @ApiProperty({
    example: '15,000.00',
    description: 'Average balance per holder in USD',
  })
  averageBalanceUsd: string;

  @ApiProperty({ example: '500.00', description: 'Largest individual balance' })
  maxBalance: string;

  @ApiProperty({ example: '0.0001', description: 'Smallest non-zero balance' })
  minBalance: string;
}

/**
 * Response DTO for zero balance users
 */
export class ZeroBalanceUsersDto {
  @ApiProperty({
    example: 1250,
    description: 'Total users with zero balance across all cryptocurrencies',
  })
  totalZeroBalanceUsers: number;

  @ApiProperty({
    example: 8750,
    description: 'Total users with non-zero balances',
  })
  totalActiveUsers: number;

  @ApiProperty({
    example: 12.5,
    description: 'Percentage of users with zero balance',
  })
  zeroBalancePercentage: number;

  @ApiProperty({
    example: [
      { coinSymbol: 'BTC', zeroBalanceCount: 5500 },
      { coinSymbol: 'ETH', zeroBalanceCount: 4200 },
      { coinSymbol: 'USDT', zeroBalanceCount: 3300 },
    ],
    description: 'Zero balance breakdown by cryptocurrency',
    type: 'array',
  })
  byCryptocurrency: Array<{ coinSymbol: string; zeroBalanceCount: number }>;
}

/**
 * Response DTO for high-value users (whales)
 */
export class HighValueUserDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'User ID' })
  userId: string;

  @ApiProperty({ example: 'whale@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'John', description: 'User first name' })
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'User last name' })
  lastName?: string;

  @ApiProperty({
    example: '2,500,000.00',
    description: 'Total portfolio value in USD',
  })
  totalBalanceUsd: string;

  @ApiProperty({ example: 'APPROVED', description: 'KYC verification status' })
  kycStatus: string;

  @ApiProperty({
    example: '2024-03-15T10:30:00.000Z',
    description: 'Account creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: [
      { coinSymbol: 'BTC', balance: '50.75', balanceUsd: '2,100,000.00' },
      { coinSymbol: 'ETH', balance: '150.25', balanceUsd: '350,000.00' },
      { coinSymbol: 'USDT', balance: '50,000.00', balanceUsd: '50,000.00' },
    ],
    description: 'Breakdown of holdings by cryptocurrency',
    type: 'array',
  })
  holdings: Array<{ coinSymbol: string; balance: string; balanceUsd: string }>;
}

/**
 * Response DTO for currency preferences
 */
export class CurrencyPreferencesDto {
  @ApiProperty({ example: 'BTC', description: 'Cryptocurrency symbol' })
  coinSymbol: string;

  @ApiProperty({ example: 'Bitcoin', description: 'Cryptocurrency name' })
  coinName: string;

  @ApiProperty({
    example: 4500,
    description: 'Number of users holding this cryptocurrency',
  })
  userCount: number;

  @ApiProperty({
    example: 65.5,
    description: 'Percentage of total users holding this cryptocurrency',
  })
  userPercentage: number;

  @ApiProperty({
    example: '1,250.75',
    description: 'Total volume held by all users',
  })
  totalVolume: string;

  @ApiProperty({
    example: '75,500,000.00',
    description: 'Total value in USD',
  })
  totalValueUsd: string;

  @ApiProperty({
    example: 15.8,
    description: 'Percentage of total portfolio value',
  })
  portfolioPercentage: number;

  @ApiProperty({
    example: 'HIGH',
    description: 'Popularity ranking',
    enum: ['HIGH', 'MEDIUM', 'LOW'],
  })
  popularityRank: string;
}

/**
 * Response DTO for wallet and funds summary
 */
export class WalletFundsSummaryDto {
  @ApiProperty({
    example: '15,750,000.00',
    description: 'Total assets across all wallets in USD',
  })
  totalAssetsUsd: string;

  @ApiProperty({
    example: '8,500,000.00',
    description: 'Total balance in hot wallets in USD',
  })
  hotWalletBalanceUsd: string;

  @ApiProperty({
    example: '7,250,000.00',
    description: 'Total balance in cold storage in USD',
  })
  coldStorageBalanceUsd: string;

  @ApiProperty({
    example: '15,750,000.00',
    description: 'Current USD value of all assets',
  })
  currentUsdValue: string;

  @ApiProperty({
    example: '15,750,000.00',
    description: 'Total platform Assets Under Management in USD',
  })
  totalPlatformAumUsd: string;
}

/**
 * Paginated response for high-value users
 */
export class PaginatedHighValueUsersDto {
  @ApiProperty({
    type: [HighValueUserDto],
    description: 'Array of high-value users',
  })
  data: HighValueUserDto[];

  @ApiProperty({
    example: 150,
    description: 'Total number of high-value users',
  })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 50, description: 'Items per page' })
  limit: number;

  @ApiProperty({ example: 3, description: 'Total number of pages' })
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
 * Response DTO for ledger balances with user information
 */
export class LedgerBalanceDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'Ledger balance entry ID' })
  id: string;

  @ApiProperty({ example: 'DEPOSIT', description: 'Operation type' })
  operation: string;

  @ApiProperty({ example: 1.5, description: 'Amount of the transaction' })
  amount: number;

  @ApiProperty({ example: 0.01, description: 'Fee for the transaction' })
  fee: number;

  @ApiProperty({ example: 0.001, description: 'Gas fee for the transaction' })
  gasFee: number;

  @ApiProperty({ example: 0.005, description: 'Commission for the transaction' })
  commission: number;

  @ApiProperty({ example: 10.5, description: 'User balance after the transaction' })
  userBalance: number;

  @ApiProperty({ example: 'uuid-v4-string', description: 'User ID' })
  userId: string;

  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  userEmail: string;

  @ApiProperty({ example: 'John', description: 'User first name' })
  userFirstName?: string;

  @ApiProperty({ example: 'Doe', description: 'User last name' })
  userLastName?: string;

  @ApiProperty({ example: 'BTC', description: 'Coin symbol' })
  coinSymbol: string;

  @ApiProperty({ example: 'Bitcoin', description: 'Coin name' })
  coinName: string;

  @ApiProperty({ example: '2025-01-01T10:30:00.000Z', description: 'Creation timestamp' })
  createdAt: Date;
}

/**
 * Response DTO for paginated ledger balances
 */
export class PaginatedLedgerBalancesDto {
  @ApiProperty({
    type: [LedgerBalanceDto],
    description: 'Array of ledger balance entries',
  })
  data: LedgerBalanceDto[];

  @ApiProperty({
    example: 150,
    description: 'Total number of ledger balance entries',
  })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 50, description: 'Items per page' })
  limit: number;

  @ApiProperty({ example: 3, description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ example: true, description: 'Whether there is a next page' })
  hasNext: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether there is a previous page',
  })
  hasPrev: boolean;
}
