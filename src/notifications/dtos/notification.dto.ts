import { IsString, IsEmail, IsOptional, IsEnum, IsNumber, IsUUID, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SendNotificationDto {
  @IsArray()
  @IsString({ each: true })
  deviceIds: string[];

  @IsString()
  title: string;

  @IsString()
  body: string;

  @IsOptional()
  data?: Record<string, string>;
}

export class SendUserNotificationDto {
  @IsUUID()
  userId: string;

  @IsString()
  title: string;

  @IsString()
  body: string;

  @IsOptional()
  data?: Record<string, string>;
}

export class RegisterDeviceDto {
  @IsUUID()
  userId: string;

  @IsString()
  deviceId: string;

  @IsString()
  fcmToken: string;
}

export class SendEmailDto {
  @IsEmail()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  body: string;

  @IsEmail()
  @IsOptional()
  from?: string;
}

export class TransactionNotificationDto {
  @IsUUID()
  userId: string;

  @IsEmail()
  userEmail: string;

  @IsEnum(['DEPOSIT', 'WITHDRAW'])
  type: 'DEPOSIT' | 'WITHDRAW';

  @IsNumber()
  amount: number;

  @IsString()
  asset: string;

  @IsUUID()
  transactionId: string;

  @IsNumber()
  @IsOptional()
  fee?: number;

  @IsNumber()
  balance: number;

  @IsString()
  userName: string;

  @IsString()
  transactionHash?: string;
}