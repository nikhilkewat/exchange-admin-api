import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for 24-hour volume and fees for a specific trading pair
 */
export class TradingPairVolumeDto {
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
    example: '12500000.00000000',
    description: '24-hour trading volume in cryptocurrency units',
  })
  volume24h: string;

  @ApiProperty({
    example: '12,500,000.00',
    description: '24-hour trading volume formatted in USD',
  })
  volume24hUsd: string;

  @ApiProperty({
    example: '31,250.00',
    description: '24-hour trading fees collected in USD',
  })
  fees24hUsd: string;

  @ApiProperty({
    example: 12500,
    description: 'Number of trades in the last 24 hours',
  })
  tradeCount24h: number;
}