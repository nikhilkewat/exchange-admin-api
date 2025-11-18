import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCoinChainDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Coin ID',
  })
  @IsNotEmpty()
  @IsUUID()
  coin_id: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Chain ID',
  })
  @IsNotEmpty()
  @IsUUID()
  chain_id: string;
}

export class UpdateCoinChainDto {
  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Coin ID',
  })
  @IsOptional()
  @IsUUID()
  coin_id?: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Chain ID',
  })
  @IsOptional()
  @IsUUID()
  chain_id?: string;
}

export class CoinChainDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier of the coin-chain relationship',
  })
  id: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Coin ID',
  })
  coin_id?: string;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Chain ID',
  })
  chain_id?: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Creation timestamp',
  })
  created_at: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Last update timestamp',
  })
  updated_at?: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Deletion timestamp',
  })
  deleted_at?: Date;
}