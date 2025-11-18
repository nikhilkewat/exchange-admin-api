import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for individual asset solvency data
 */
export class AssetSolvencyDto {
  @ApiProperty({
    example: 'BTC',
    description: 'Cryptocurrency symbol',
  })
  asset: string;

  @ApiProperty({
    example: '150.5',
    description: 'Total user deposits (liabilities) for this asset',
  })
  totalLiabilities: string;

  @ApiProperty({
    example: '200.75',
    description: 'Total exchange balance (assets) for this asset from Fireblocks',
  })
  totalAssets: string;

  @ApiProperty({
    example: '150.5',
    description: 'Total user deposits (liabilities) for this asset',
  })
  totalLiabilitiesUsd: string;

  @ApiProperty({
    example: '200.75',
    description: 'Total exchange balance (assets) for this asset from Fireblocks',
  })
  totalAssetsUsd: string;

  @ApiProperty({
    example: '1.33',
    description: 'Solvency ratio (Total Assets / Total Liabilities)',
  })
  solvencyRatio: string;

  @ApiProperty({
    example: '50.25',
    description: 'Difference between assets and liabilities',
  })
  difference: string;
}

/**
 * Response DTO for exchange solvency overview
 */
export class SolvencyDto {
  @ApiProperty({
    example: '1500000.00',
    description: 'Total liabilities across all assets in USD',
  })
  totalLiabilitiesUsd: string;

  @ApiProperty({
    example: '2000000.00',
    description: 'Total assets across all assets in USD',
  })
  totalAssetsUsd: string;

  @ApiProperty({
    example: '1.33',
    description: 'Overall solvency ratio (Total Assets / Total Liabilities)',
  })
  solvencyRatio: string;

  @ApiProperty({
    example: '500000.00',
    description: 'Total difference between assets and liabilities in USD',
  })
  differenceUsd: string;

  @ApiProperty({
    type: [AssetSolvencyDto],
    description: 'Solvency data broken down by asset',
  })
  byAsset: AssetSolvencyDto[];
}