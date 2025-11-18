import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsArray,
  ValidateNested,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

// ================ ROLE DTOs ================

/**
 * DTO for creating a new role
 */
export class CreateRoleDto {
  @ApiProperty({
    example: 'CONTENT_MANAGER',
    description: 'Role name (will be converted to uppercase)',
    minLength: 2,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'Role name must be at least 2 characters long' })
  @MaxLength(50, { message: 'Role name cannot exceed 50 characters' })
  role: string;
}

/**
 * DTO for updating an existing role
 */
export class UpdateRoleDto {
  @ApiPropertyOptional({
    example: 'SENIOR_CONTENT_MANAGER',
    description: 'Updated role name (will be converted to uppercase)',
    minLength: 2,
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Role name must be at least 2 characters long' })
  @MaxLength(50, { message: 'Role name cannot exceed 50 characters' })
  role?: string;
}

/**
 * Response DTO for role data
 */
export class RoleResponseDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique role identifier',
  })
  id: string;

  @ApiProperty({ example: 'CONTENT_MANAGER', description: 'Role name' })
  role: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Role creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T12:30:00.000Z',
    description: 'Last update date',
  })
  updatedAt?: Date;

  @ApiProperty({ example: 5, description: 'Number of users with this role' })
  userCount?: number;

  @ApiProperty({
    example: 12,
    description: 'Number of permissions assigned to this role',
  })
  permissionCount?: number;
}

/**
 * DTO for role assignment to user
 */
export class AssignRoleDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID to assign role to',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4', { message: 'User ID must be a valid UUID' })
  userId: string;

  @ApiProperty({
    example: 'CONTENT_MANAGER',
    description: 'Role name to assign',
  })
  @IsString()
  @IsNotEmpty()
  roleName: string;
}

/**
 * DTO for bulk role assignment
 */
export class BulkAssignRoleDto {
  @ApiProperty({
    example: ['uuid-1', 'uuid-2', 'uuid-3'],
    description: 'Array of user IDs to assign role to',
    type: [String],
  })
  @IsArray()
  @IsUUID('4', { each: true, message: 'Each user ID must be a valid UUID' })
  userIds: string[];

  @ApiProperty({
    example: 'CONTENT_MANAGER',
    description: 'Role name to assign',
  })
  @IsString()
  @IsNotEmpty()
  roleName: string;
}

/**
 * Response DTO for user-role assignments
 */
export class UserRoleResponseDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'User ID' })
  id: string;

  @ApiProperty({ example: 'john.doe@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'John', description: 'First name' })
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  lastName?: string;

  @ApiProperty({
    example: ['CONTENT_MANAGER', 'USER'],
    description: 'Roles assigned to user',
    type: [String],
  })
  roles: string[];

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'User creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T11:30:00.000Z',
    description: 'Role assignment date',
  })
  roleAssignedAt?: Date;
}

/**
 * DTO for pagination parameters
 */
export class PaginationDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number (starts from 1)',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Number of items per page',
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

  @ApiPropertyOptional({ example: 'role', description: 'Field to sort by' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    example: 'asc',
    description: 'Sort order',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

/**
 * Response DTO for paginated results
 */
export class PaginatedResponseDto<T> {
  @ApiProperty({ description: 'Array of items' })
  data: T[];

  @ApiProperty({ example: 100, description: 'Total number of items' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 10, description: 'Number of items per page' })
  limit: number;

  @ApiProperty({ example: 10, description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ example: true, description: 'Whether there is a next page' })
  hasNext: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether there is a previous page',
  })
  hasPrev: boolean;
}
