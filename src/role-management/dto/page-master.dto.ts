import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsInt,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

// ================ PAGE MASTER DTOs ================

/**
 * DTO for creating a new page/module
 */
export class CreatePageDto {
  @ApiProperty({
    example: 'User Management',
    description: 'Page/module name',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'Page name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Page name cannot exceed 100 characters' })
  pageName: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Parent page ID (for hierarchical structure)',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Parent ID must be an integer' })
  parentId?: number;
}

/**
 * DTO for updating an existing page/module
 */
export class UpdatePageDto {
  @ApiPropertyOptional({
    example: 'Advanced User Management',
    description: 'Updated page/module name',
    minLength: 2,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Page name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Page name cannot exceed 100 characters' })
  pageName?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Parent page ID (for hierarchical structure)',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Parent ID must be an integer' })
  parentId?: number;
}

/**
 * Response DTO for page/module data
 */
export class PageResponseDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique page identifier',
  })
  id: string;

  @ApiProperty({ example: 'User Management', description: 'Page/module name' })
  pageName: string;

  @ApiProperty({ example: 1, description: 'Auto-incrementing main ID' })
  mainId: number;

  @ApiProperty({
    example: null,
    description: 'Parent page ID (null for root pages)',
  })
  parentId?: number;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Page creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: 5,
    description: 'Number of roles with permissions on this page',
  })
  roleCount?: number;

  @ApiProperty({
    example: 15,
    description: 'Number of active permissions on this page',
  })
  permissionCount?: number;

  @ApiProperty({
    example: [],
    description: 'Child pages (for hierarchical structure)',
    type: () => [PageResponseDto],
  })
  children?: PageResponseDto[];
}

/**
 * DTO for page hierarchy response
 */
export class PageHierarchyDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'Page ID' })
  id: string;

  @ApiProperty({ example: 'User Management', description: 'Page name' })
  pageName: string;

  @ApiProperty({ example: 1, description: 'Main ID' })
  mainId: number;

  @ApiProperty({ example: 0, description: 'Hierarchy level (0 for root)' })
  level: number;

  @ApiProperty({
    example: 'Dashboard > Admin > User Management',
    description: 'Full path',
  })
  path: string;

  @ApiProperty({
    example: [],
    description: 'Child pages',
    type: () => [PageHierarchyDto],
  })
  children: PageHierarchyDto[];
}

/**
 * DTO for page permission statistics
 */
export class PagePermissionStatsDto {
  @ApiProperty({ example: 'User Management', description: 'Page name' })
  pageName: string;

  @ApiProperty({ example: 5, description: 'Total roles with access' })
  totalRoles: number;

  @ApiProperty({ example: 3, description: 'Roles with view permission' })
  viewRoles: number;

  @ApiProperty({ example: 2, description: 'Roles with add permission' })
  addRoles: number;

  @ApiProperty({ example: 2, description: 'Roles with update permission' })
  updateRoles: number;

  @ApiProperty({ example: 1, description: 'Roles with delete permission' })
  deleteRoles: number;

  @ApiProperty({
    example: ['ADMIN', 'USER_MANAGER'],
    description: 'List of roles with access',
    type: [String],
  })
  rolesWithAccess: string[];
}
