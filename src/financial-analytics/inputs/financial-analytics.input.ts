import { InputType, Field, Int } from '@nestjs/graphql';
import {
  IsOptional,
  IsString,
  IsNumber,
  IsDateString,
  Min,
} from 'class-validator';

// ================ WALLET ANALYTICS INPUTS ================

@InputType()
export class WalletAnalyticsInput {
  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @Field({ nullable: true, defaultValue: 20 })
  @IsOptional()
  @Min(0)
  limit?: number = 20;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  coinSymbol?: string;

  @Field({ nullable: true, defaultValue: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

@InputType()
export class HighValueUsersInput {
  @Field({ nullable: true, defaultValue: 10000 })
  @IsOptional()
  @Min(0)
  minBalance?: number = 10000;

  @Field({ nullable: true, defaultValue: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @Field({
    nullable: true,
    defaultValue: 50,
    description: 'Items per page (use 0 for all records)',
  })
  @IsOptional()
  @Min(0)
  limit?: number = 50;
}

// ================ TRANSACTION ANALYTICS INPUTS ================

@InputType()
export class TransactionAnalyticsInput {
  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @Field({
    nullable: true,
    defaultValue: 20,
    description: 'Items per page (use 0 for all records)',
  })
  @IsOptional()
  @Min(0)
  limit?: number = 20;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  coinSymbol?: string;

  @Field({ nullable: true, defaultValue: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  status?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  userSegment?: string;
}

// ================ USER ACTIVITY ANALYTICS INPUTS ================

@InputType()
export class UserActivityAnalyticsInput {
  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @Field({
    nullable: true,
    defaultValue: 50,
    description: 'Items per page for top active users (use 0 for all records)',
  })
  @IsOptional()
  @Min(0)
  limit?: number = 50;

  @Field({
    nullable: true,
    description: 'Start date for custom date range analytics (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @Field({
    nullable: true,
    description: 'End date for custom date range analytics (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

// ================ ORDER MANAGEMENT ANALYTICS INPUTS ================

@InputType()
export class OrderManagementAnalyticsInput {
  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @Field({
    nullable: true,
    defaultValue: 20,
    description: 'Items per page (use 0 for all records)',
  })
  @IsOptional()
  @Min(0)
  limit?: number = 20;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  tradingPair?: string;

  @Field({ nullable: true, defaultValue: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  status?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  orderType?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  userSegment?: string;
}

// ================ USER ORDER DETAILS INPUTS ================

@InputType()
export class UserOrderDetailsInput {
  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  @Min(1)
  page?: number = 1;

  @Field({
    nullable: true,
    defaultValue: 20,
    description: 'Items per page (use 0 for all records)',
  })
  @IsOptional()
  @Min(0)
  limit?: number = 20;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  status?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  orderType?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  tradingPair?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  userEmail?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  userId?: string;
}
