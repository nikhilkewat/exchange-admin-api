import { IsString, IsNumber, IsBoolean, IsOptional, IsEnum } from 'class-validator';

export type WalletTransactionOperation = 
  | "DEPOSIT" 
  | "WITHDRAW" 
  | "TRANSFER" 
  | "TRANSFER_FROM_USER" 
  | "TRADE" 
  | "BUY" 
  | "SELL";

export class CreateWalletTransactionDto {
  @IsString()
  walletId: string;

  @IsNumber()
  signedValue: number;

  @IsNumber()
  value: number;

  @IsBoolean()
  isAddition: boolean;

  @IsEnum(["DEPOSIT", "WITHDRAW", "TRANSFER", "TRANSFER_FROM_USER", "TRADE", "BUY", "SELL"])
  operations: WalletTransactionOperation;

  @IsString()
  @IsOptional()
  orderId?: string;
}

export class WalletTransactionDto {
  @IsString()
  id: string;

  @IsString()
  walletId: string;

  @IsNumber()
  signedValue: number;

  @IsNumber()
  value: number;

  @IsBoolean()
  isAddition: boolean;

  @IsString()
  operations: string;

  @IsString()
  @IsOptional()
  orderId?: string;

  @IsString()
  createdAt: Date;

  @IsString()
  @IsOptional()
  updatedAt?: Date;
}