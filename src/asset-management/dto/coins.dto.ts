import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsBoolean, IsEnum, Min, Max } from 'class-validator';

export class CreateCoinDto {
  @ApiProperty({
    example: 'Bitcoin',
    description: 'Full name of the cryptocurrency',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: 'BTC',
    description: 'Symbol of the cryptocurrency',
  })
  @IsNotEmpty()
  @IsString()
  symbol: string;

  @ApiPropertyOptional({
    example: '10000000000',
    description: 'Price in USD',
  })
  @IsOptional()
  @IsString()
  priceUsd?: string;

  @ApiPropertyOptional({
    example: '0.5',
    description: '24-hour percentage change',
  })
  @IsOptional()
  @IsString()
  percentChange24h?: string;

  @ApiPropertyOptional({
    example: '0.1',
    description: '1-hour percentage change',
  })
  @IsOptional()
  @IsString()
  percentChange1h?: string;

  @ApiPropertyOptional({
    example: '2.5',
    description: '7-day percentage change',
  })
  @IsOptional()
  @IsString()
  percentChange7d?: string;

  @ApiPropertyOptional({
    example: '1.0',
    description: 'Price in BTC',
  })
  @IsOptional()
  @IsString()
  priceBtc?: string;

  @ApiPropertyOptional({
    example: '1000000000',
    description: '24-hour trading volume',
  })
  @IsOptional()
  @IsString()
  volume24?: string;

  @ApiPropertyOptional({
    example: '50000000000',
    description: 'Market capitalization in USD',
  })
  @IsOptional()
  @IsString()
  marketCapUsd?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Rank of the cryptocurrency',
  })
  @IsOptional()
  @IsNumber()
  rank?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Visibility status of the coin',
  })
  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;

  @ApiPropertyOptional({
    example: 'ethereum',
    description: 'Blockchain key',
  })
  @IsOptional()
  @IsString()
  blockchainKey?: string;

  @ApiPropertyOptional({
    example: 'ethereum',
    description: 'Chain name',
  })
  @IsOptional()
  @IsString()
  chain?: string;

  @ApiPropertyOptional({
    example: '0x1234567890abcdef',
    description: 'Contract address',
  })
  @IsOptional()
  @IsString()
  contractAddress?: string;

  @ApiPropertyOptional({
    example: 0.001,
    description: 'Deposit fee',
  })
  @IsOptional()
  @IsNumber()
  depositFee?: number;

  @ApiPropertyOptional({
    example: 0.002,
    description: 'Minimum deposit amount',
  })
  @IsOptional()
  @IsNumber()
  minDepositAmount?: number;

  @ApiPropertyOptional({
    example: 0.003,
    description: 'Minimum withdrawal amount',
  })
  @IsOptional()
  @IsNumber()
  minWithdrawAmount?: number;

  @ApiPropertyOptional({
    example: 8,
    description: 'Precision of the coin',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(18)
  precision?: number;

  @ApiPropertyOptional({
    example: 0.004,
    description: 'Withdrawal fee',
  })
  @IsOptional()
  @IsNumber()
  withdrawFee?: number;
}

export class UpdateCoinDto {
  @ApiPropertyOptional({
    example: 'Bitcoin',
    description: 'Full name of the cryptocurrency',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'BTC',
    description: 'Symbol of the cryptocurrency',
  })
  @IsOptional()
  @IsString()
  symbol?: string;

  @ApiPropertyOptional({
    example: '10000000000',
    description: 'Price in USD',
  })
  @IsOptional()
  @IsString()
  priceUsd?: string;

  @ApiPropertyOptional({
    example: '0.5',
    description: '24-hour percentage change',
  })
  @IsOptional()
  @IsString()
  percentChange24h?: string;

  @ApiPropertyOptional({
    example: '0.1',
    description: '1-hour percentage change',
  })
  @IsOptional()
  @IsString()
  percentChange1h?: string;

  @ApiPropertyOptional({
    example: '2.5',
    description: '7-day percentage change',
  })
  @IsOptional()
  @IsString()
  percentChange7d?: string;

  @ApiPropertyOptional({
    example: '1.0',
    description: 'Price in BTC',
  })
  @IsOptional()
  @IsString()
  priceBtc?: string;

  @ApiPropertyOptional({
    example: '1000000000',
    description: '24-hour trading volume',
  })
  @IsOptional()
  @IsString()
  volume24?: string;

  @ApiPropertyOptional({
    example: '50000000000',
    description: 'Market capitalization in USD',
  })
  @IsOptional()
  @IsString()
  marketCapUsd?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Rank of the cryptocurrency',
  })
  @IsOptional()
  @IsNumber()
  rank?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Visibility status of the coin',
  })
  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;

  @ApiPropertyOptional({
    example: 'ethereum',
    description: 'Blockchain key',
  })
  @IsOptional()
  @IsString()
  blockchainKey?: string;

  @ApiPropertyOptional({
    example: 'ethereum',
    description: 'Chain name',
  })
  @IsOptional()
  @IsString()
  chain?: string;

  @ApiPropertyOptional({
    example: '0x1234567890abcdef',
    description: 'Contract address',
  })
  @IsOptional()
  @IsString()
  contractAddress?: string;

  @ApiPropertyOptional({
    example: 0.001,
    description: 'Deposit fee',
  })
  @IsOptional()
  @IsNumber()
  depositFee?: number;

  @ApiPropertyOptional({
    example: 0.002,
    description: 'Minimum deposit amount',
  })
  @IsOptional()
  @IsNumber()
  minDepositAmount?: number;

  @ApiPropertyOptional({
    example: 0.003,
    description: 'Minimum withdrawal amount',
  })
  @IsOptional()
  @IsNumber()
  minWithdrawAmount?: number;

  @ApiPropertyOptional({
    example: 8,
    description: 'Precision of the coin',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(18)
  precision?: number;

  @ApiPropertyOptional({
    example: 0.004,
    description: 'Withdrawal fee',
  })
  @IsOptional()
  @IsNumber()
  withdrawFee?: number;
}

export class CoinDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier of the coin',
  })
  id: string;

  @ApiProperty({
    example: 'Bitcoin',
    description: 'Full name of the cryptocurrency',
  })
  name: string;

  @ApiProperty({
    example: 'BTC',
    description: 'Symbol of the cryptocurrency',
  })
  symbol: string;

  @ApiPropertyOptional({
    example: '10000000000',
    description: 'Price in USD',
  })
  priceUsd?: string;

  @ApiPropertyOptional({
    example: '0.5',
    description: '24-hour percentage change',
  })
  percentChange24h?: string;

  @ApiPropertyOptional({
    example: '0.1',
    description: '1-hour percentage change',
  })
  percentChange1h?: string;

  @ApiPropertyOptional({
    example: '2.5',
    description: '7-day percentage change',
  })
  percentChange7d?: string;

  @ApiPropertyOptional({
    example: '1.0',
    description: 'Price in BTC',
  })
  priceBtc?: string;

  @ApiPropertyOptional({
    example: '1000000000',
    description: '24-hour trading volume',
  })
  volume24?: string;

  @ApiPropertyOptional({
    example: '50000000000',
    description: 'Market capitalization in USD',
  })
  marketCapUsd?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Rank of the cryptocurrency',
  })
  rank?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Visibility status of the coin',
  })
  isVisible?: boolean;

  @ApiPropertyOptional({
    example: 'ethereum',
    description: 'Blockchain key',
  })
  blockchainKey?: string;

  @ApiPropertyOptional({
    example: 'ethereum',
    description: 'Chain name',
  })
  chain?: string;

  @ApiPropertyOptional({
    example: '0x1234567890abcdef',
    description: 'Contract address',
  })
  contractAddress?: string;

  @ApiPropertyOptional({
    example: 0.001,
    description: 'Deposit fee',
  })
  depositFee?: number;

  @ApiPropertyOptional({
    example: 0.002,
    description: 'Minimum deposit amount',
  })
  minDepositAmount?: number;

  @ApiPropertyOptional({
    example: 0.003,
    description: 'Minimum withdrawal amount',
  })
  minWithdrawAmount?: number;

  @ApiPropertyOptional({
    example: 8,
    description: 'Precision of the coin',
  })
  precision?: number;

  @ApiPropertyOptional({
    example: 0.004,
    description: 'Withdrawal fee',
  })
  withdrawFee?: number;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Creation timestamp',
  })
  createdAt: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Last update timestamp',
  })
  updatedAt?: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Deletion timestamp',
  })
  deletedAt?: Date;
}