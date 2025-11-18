import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateLedgerBalanceDto {
  @IsString()
  @IsOptional()
  operation?: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsNumber()
  @IsOptional()
  fee?: number;

  @IsNumber()
  @IsOptional()
  gasFee?: number;

  @IsNumber()
  @IsOptional()
  commission?: number;

  @IsNumber()
  @IsOptional()
  userBalance?: number;

  @IsString()
  @IsOptional()
  coinId?: string;
}

export class LedgerBalanceDto {
  @IsString()
  id: string;

  @IsString()
  @IsOptional()
  operation?: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsNumber()
  @IsOptional()
  fee?: number;

  @IsNumber()
  @IsOptional()
  gasFee?: number;

  @IsNumber()
  @IsOptional()
  commission?: number;

  @IsNumber()
  @IsOptional()
  userBalance?: number;

  @IsString()
  @IsOptional()
  coinId?: string;

  @IsString()
  createdAt: Date;
}