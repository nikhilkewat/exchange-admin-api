import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsDate } from 'class-validator';

export class CreateChainDto {
  @ApiProperty({
    example: 'Ethereum',
    description: 'Name of the blockchain',
  })
  @IsNotEmpty()
  @IsString()
  chain_name: string;

  @ApiPropertyOptional({
    example: '1',
    description: 'Chain ID',
  })
  @IsOptional()
  @IsString()
  chain_id?: string;

  @ApiPropertyOptional({
    example: 12,
    description: 'Number of trade confirmations required',
  })
  @IsOptional()
  @IsNumber()
  trade_confirmation?: number;

  @ApiPropertyOptional({
    example: '3',
    description: 'Number of withdrawal confirmations required',
  })
  @IsOptional()
  @IsString()
  withdrawl_confirmation?: string;

  @ApiPropertyOptional({
    example: 'https://etherscan.io',
    description: 'Block explorer URL',
  })
  @IsOptional()
  @IsString()
  block_explorer_url?: string;

  @ApiPropertyOptional({
    example: 'https://mainnet.infura.io/v3/YOUR_PROJECT_ID',
    description: 'Chain RPC URL',
  })
  @IsOptional()
  @IsString()
  chain_rpc_url?: string;
}

export class UpdateChainDto {
  @ApiPropertyOptional({
    example: 'Ethereum',
    description: 'Name of the blockchain',
  })
  @IsOptional()
  @IsString()
  chain_name?: string;

  @ApiPropertyOptional({
    example: '1',
    description: 'Chain ID',
  })
  @IsOptional()
  @IsString()
  chain_id?: string;

  @ApiPropertyOptional({
    example: 12,
    description: 'Number of trade confirmations required',
  })
  @IsOptional()
  @IsNumber()
  trade_confirmation?: number;

  @ApiPropertyOptional({
    example: '3',
    description: 'Number of withdrawal confirmations required',
  })
  @IsOptional()
  @IsString()
  withdrawl_confirmation?: string;

  @ApiPropertyOptional({
    example: 'https://etherscan.io',
    description: 'Block explorer URL',
  })
  @IsOptional()
  @IsString()
  block_explorer_url?: string;

  @ApiPropertyOptional({
    example: 'https://mainnet.infura.io/v3/YOUR_PROJECT_ID',
    description: 'Chain RPC URL',
  })
  @IsOptional()
  @IsString()
  chain_rpc_url?: string;
}

export class ChainDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier of the chain',
  })
  id: string;

  @ApiProperty({
    example: 'Ethereum',
    description: 'Name of the blockchain',
  })
  chain_name: string;

  @ApiPropertyOptional({
    example: '1',
    description: 'Chain ID',
  })
  chain_id?: string;

  @ApiPropertyOptional({
    example: 12,
    description: 'Number of trade confirmations required',
  })
  trade_confirmation?: number;

  @ApiPropertyOptional({
    example: '3',
    description: 'Number of withdrawal confirmations required',
  })
  withdrawl_confirmation?: string;

  @ApiPropertyOptional({
    example: 'https://etherscan.io',
    description: 'Block explorer URL',
  })
  block_explorer_url?: string;

  @ApiPropertyOptional({
    example: 'https://mainnet.infura.io/v3/YOUR_PROJECT_ID',
    description: 'Chain RPC URL',
  })
  chain_rpc_url?: string;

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