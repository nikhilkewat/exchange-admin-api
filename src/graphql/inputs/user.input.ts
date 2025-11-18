import { InputType, Field } from '@nestjs/graphql';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsEnum,
  IsDateString,
} from 'class-validator';

@InputType()
export class UserFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  email?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  firstName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  lastName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isBlocked?: boolean;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isDisabledAccount?: boolean;

  @Field({ nullable: true })
  @IsOptional()
  @IsEnum(['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'])
  isVerified?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  role?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  createdAfter?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  createdBefore?: string;
}

@InputType()
export class PaginationInput {
  @Field({ nullable: true, defaultValue: 1 })
  @IsOptional()
  page?: number = 1;

  @Field({ nullable: true, defaultValue: 10 })
  @IsOptional()
  limit?: number = 10;

  @Field({ nullable: true, defaultValue: 'createdAt' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @Field({ nullable: true, defaultValue: 'desc' })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

@InputType()
export class UpdateKycStatusInput {
  @Field()
  @IsEnum(['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'])
  kycStatus: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  reason?: string;
}
