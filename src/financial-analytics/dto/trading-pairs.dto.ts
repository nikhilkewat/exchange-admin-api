import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsEnum, IsBoolean } from 'class-validator';

export enum TradingGroupState {
  ENABLED = 'ENABLED',
  DISABLED = 'DISABLED',
}

export class CreateTradingPairDto {
  @ApiProperty({
    example: 'BTC/USDT',
    description: 'Name of the trading pair',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'ID of the base coin',
  })
  @IsNotEmpty()
  @IsString()
  baseCoinId: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'ID of the quote coin',
  })
  @IsNotEmpty()
  @IsString()
  quoteCoinId: string;

  @ApiProperty({
    example: 8,
    description: 'Price precision for the trading pair',
  })
  @IsNotEmpty()
  @IsNumber()
  pricePrecision: number;

  @ApiProperty({
    example: 8,
    description: 'Amount precision for the trading pair',
  })
  @IsNotEmpty()
  @IsNumber()
  amountPrecision: number;

  @ApiPropertyOptional({
    example: 0.0001,
    description: 'Minimum price for orders in this trading pair',
  })
  @IsOptional()
  @IsNumber()
  minPrice?: number;

  @ApiPropertyOptional({
    example: 0.001,
    description: 'Maximum price for orders in this trading pair',
  })
  @IsOptional()
  @IsNumber()
  maxPrice?: number;

  @ApiPropertyOptional({
    example: 0.00001,
    description: 'Minimum amount for orders in this trading pair',
  })
  @IsOptional()
  @IsNumber()
  minAmount?: number;

  @ApiPropertyOptional({
    example: 0.1,
    description: 'Trading fees for this trading pair',
  })
  @IsOptional()
  @IsNumber()
  tradingFees?: number;

  @ApiPropertyOptional({
    example: TradingGroupState.ENABLED,
    description: 'State of the trading pair',
    enum: TradingGroupState,
  })
  @IsOptional()
  @IsEnum(TradingGroupState)
  state?: TradingGroupState;
}

export class UpdateTradingPairDto {
  @ApiPropertyOptional({
    example: 'BTC/USDT',
    description: 'Name of the trading pair',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'ID of the base coin',
  })
  @IsOptional()
  @IsString()
  baseCoinId?: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'ID of the quote coin',
  })
  @IsOptional()
  @IsString()
  quoteCoinId?: string;

  @ApiPropertyOptional({
    example: 8,
    description: 'Price precision for the trading pair',
  })
  @IsOptional()
  @IsNumber()
  pricePrecision?: number;

  @ApiPropertyOptional({
    example: 8,
    description: 'Amount precision for the trading pair',
  })
  @IsOptional()
  @IsNumber()
  amountPrecision?: number;

  @ApiPropertyOptional({
    example: 0.0001,
    description: 'Minimum price for orders in this trading pair',
  })
  @IsOptional()
  @IsNumber()
  minPrice?: number;

  @ApiPropertyOptional({
    example: 0.001,
    description: 'Maximum price for orders in this trading pair',
  })
  @IsOptional()
  @IsNumber()
  maxPrice?: number;

  @ApiPropertyOptional({
    example: 0.00001,
    description: 'Minimum amount for orders in this trading pair',
  })
  @IsOptional()
  @IsNumber()
  minAmount?: number;

  @ApiPropertyOptional({
    example: 0.1,
    description: 'Trading fees for this trading pair',
  })
  @IsOptional()
  @IsNumber()
  tradingFees?: number;

  @ApiPropertyOptional({
    example: TradingGroupState.DISABLED,
    description: 'State of the trading pair',
    enum: TradingGroupState,
  })
  @IsOptional()
  @IsEnum(TradingGroupState)
  state?: TradingGroupState;
}

export class TradingPairDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier of the trading pair',
  })
  id: string;

  @ApiProperty({
    example: 'BTC/USDT',
    description: 'Name of the trading pair',
  })
  name: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'ID of the base coin',
  })
  baseCoinId: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'ID of the quote coin',
  })
  quoteCoinId: string;

  @ApiProperty({
    example: 'Bitcoin',
    description: 'Name of the base coin',
  })
  baseCoinName: string;

  @ApiProperty({
    example: 'Tether USD',
    description: 'Name of the quote coin',
  })
  quoteCoinName: string;

  @ApiProperty({
    example: 'BTC',
    description: 'Symbol of the base coin',
  })
  baseCoinSymbol: string;

  @ApiProperty({
    example: 'USDT',
    description: 'Symbol of the quote coin',
  })
  quoteCoinSymbol: string;

  @ApiProperty({
    example: 8,
    description: 'Price precision for the trading pair',
  })
  pricePrecision: number;

  @ApiProperty({
    example: 8,
    description: 'Amount precision for the trading pair',
  })
  amountPrecision: number;

  @ApiProperty({
    example: 0.0001,
    description: 'Minimum price for orders in this trading pair',
  })
  minPrice: number;

  @ApiProperty({
    example: 0.001,
    description: 'Maximum price for orders in this trading pair',
  })
  maxPrice: number;

  @ApiProperty({
    example: 0.00001,
    description: 'Minimum amount for orders in this trading pair',
  })
  minAmount: number;

  @ApiProperty({
    example: 0.1,
    description: 'Trading fees for this trading pair',
  })
  tradingFees: number;

  @ApiProperty({
    example: TradingGroupState.ENABLED,
    description: 'State of the trading pair',
    enum: TradingGroupState,
  })
  state: TradingGroupState;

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