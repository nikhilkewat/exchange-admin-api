import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsDecimal, ValidateIf } from 'class-validator';

export class CreateTierDto {
  @ApiPropertyOptional({
    example: 'Silver',
    description: 'Name of the tier',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: '10000',
    description: 'Days volume requirement',
  })
  @IsOptional()
  @IsString()
  daysvolume?: string;

  @ApiPropertyOptional({
    example: 0.1,
    description: 'Maker fees percentage',
  })
  @IsOptional()
  @IsNumber()
  makerFee?: number;

  @ApiPropertyOptional({
    example: 0.2,
    description: 'Taker fees percentage',
  })
  @IsOptional()
  @IsNumber()
  takerFee?: number;
}

export class UpdateTierDto {
  @ApiPropertyOptional({
    example: 'Gold',
    description: 'Name of the tier',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: '50000',
    description: 'Days volume requirement',
  })
  @IsOptional()
  @IsString()
  daysvolume?: string;

  @ApiPropertyOptional({
    example: 0.05,
    description: 'Maker fees percentage',
  })
  @IsOptional()
  @IsNumber()
  makerFee?: number;

  @ApiPropertyOptional({
    example: 0.1,
    description: 'Taker fees percentage',
  })
  @IsOptional()
  @IsNumber()
  takerFee?: number;
}

export class TierDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier of the tier',
  })
  id: string;

  @ApiPropertyOptional({
    example: 'Silver',
    description: 'Name of the tier',
  })
  name?: string;

  @ApiPropertyOptional({
    example: '10000',
    description: 'Days volume requirement',
  })
  daysvolume?: string;

  @ApiPropertyOptional({
    example: 0.1,
    description: 'Maker fees percentage',
  })
  makerFee?: number;

  @ApiPropertyOptional({
    example: 0.2,
    description: 'Taker fees percentage',
  })
  takerFee?: number;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Creation timestamp',
  })
  createdat: Date;
}