import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for 24-hour trading volume
 */
export class TradingVolume24hDto {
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
}
