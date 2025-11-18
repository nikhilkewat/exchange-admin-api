import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString, IsInt, Min, IsEnum } from 'class-validator';
import { Process } from '@prisma/client';

/**
 * DTO for pagination parameters for pending KYC users
 */
export class PendingKycPaginationDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number (ignored when limit=0)',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Items per page. Use 0 to get ALL users without pagination.',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 'docSubmissionDate',
    description: 'Field to sort by',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'docSubmissionDate';

  @ApiPropertyOptional({
    example: 'asc',
    description: 'Sort order',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'asc';

  @ApiPropertyOptional({
    example: 'PENDING',
    description: 'Filter by KYC verification status',
    enum: Process,
  })
  @IsOptional()
  @IsEnum(Process)
  status?: Process;
}