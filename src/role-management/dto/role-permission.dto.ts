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

// ================ ROLE PERMISSION DTOs ================

/**
 * DTO for creating a role permission (role transaction)
 */
export class CreateRolePermissionDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'Role ID' })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4', { message: 'Role ID must be a valid UUID' })
  roleId: string;

  @ApiProperty({ example: 'uuid-v4-string', description: 'Page/Module ID' })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4', { message: 'Page ID must be a valid UUID' })
  pageId: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Can view permission',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  canView?: boolean = true;

  @ApiPropertyOptional({
    example: true,
    description: 'Can add permission',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  canAdd?: boolean = true;

  @ApiPropertyOptional({
    example: true,
    description: 'Can update permission',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  canUpdate?: boolean = true;

  @ApiPropertyOptional({
    example: true,
    description: 'Can delete permission',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  canDelete?: boolean = true;

  @ApiPropertyOptional({
    example: true,
    description: 'Show in menu',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  showInMenu?: boolean = true;

  @ApiPropertyOptional({
    example: true,
    description: 'Is active',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

/**
 * DTO for updating role permissions
 */
export class UpdateRolePermissionDto {
  @ApiPropertyOptional({ example: true, description: 'Can view permission' })
  @IsOptional()
  @IsBoolean()
  canView?: boolean;

  @ApiPropertyOptional({ example: true, description: 'Can add permission' })
  @IsOptional()
  @IsBoolean()
  canAdd?: boolean;

  @ApiPropertyOptional({ example: true, description: 'Can update permission' })
  @IsOptional()
  @IsBoolean()
  canUpdate?: boolean;

  @ApiPropertyOptional({ example: true, description: 'Can delete permission' })
  @IsOptional()
  @IsBoolean()
  canDelete?: boolean;

  @ApiPropertyOptional({ example: true, description: 'Show in menu' })
  @IsOptional()
  @IsBoolean()
  showInMenu?: boolean;

  @ApiPropertyOptional({ example: true, description: 'Is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/**
 * DTO for bulk permission assignment
 */
export class BulkPermissionDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'Role ID' })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4', { message: 'Role ID must be a valid UUID' })
  roleId: string;

  @ApiProperty({
    example: ['uuid-1', 'uuid-2'],
    description: 'Array of page IDs',
    type: [String],
  })
  @IsArray()
  @IsUUID('4', { each: true, message: 'Each page ID must be a valid UUID' })
  pageIds: string[];

  @ApiProperty({
    description: 'Permission settings to apply to all pages',
    example: {
      canView: true,
      canAdd: false,
      canUpdate: true,
      canDelete: false,
      showInMenu: true,
      isActive: true,
    },
  })
  @ValidateNested()
  @Type(() => CreateRolePermissionDto)
  permissions: Omit<CreateRolePermissionDto, 'roleId' | 'pageId'>;
}

/**
 * Response DTO for role permission data
 */
export class RolePermissionResponseDto {
  @ApiProperty({ example: 'uuid-v4-string', description: 'Permission ID' })
  id: string;

  @ApiProperty({ example: 'uuid-v4-string', description: 'Role ID' })
  roleId: string;

  @ApiProperty({ example: 'CONTENT_MANAGER', description: 'Role name' })
  roleName: string;

  @ApiProperty({ example: 'uuid-v4-string', description: 'Page ID' })
  pageId: string;

  @ApiProperty({ example: 'User Management', description: 'Page name' })
  pageName: string;

  @ApiProperty({ example: true, description: 'Can view permission' })
  canView: boolean;

  @ApiProperty({ example: true, description: 'Can add permission' })
  canAdd: boolean;

  @ApiProperty({ example: true, description: 'Can update permission' })
  canUpdate: boolean;

  @ApiProperty({ example: true, description: 'Can delete permission' })
  canDelete: boolean;

  @ApiProperty({ example: true, description: 'Show in menu' })
  showInMenu: boolean;

  @ApiProperty({ example: true, description: 'Is active' })
  isActive: boolean;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Creation date',
  })
  createdAt: Date;
}

/**
 * DTO for role permission summary
 */
export class RolePermissionSummaryDto {
  @ApiProperty({ example: 'CONTENT_MANAGER', description: 'Role name' })
  roleName: string;

  @ApiProperty({ example: 15, description: 'Total permissions assigned' })
  totalPermissions: number;

  @ApiProperty({ example: 12, description: 'Active permissions' })
  activePermissions: number;

  @ApiProperty({ example: 10, description: 'Viewable pages' })
  viewablePages: number;

  @ApiProperty({ example: 8, description: 'Editable pages' })
  editablePages: number;

  @ApiProperty({
    example: ['User Management', 'Content Management', 'Reports'],
    description: 'List of accessible page names',
    type: [String],
  })
  accessiblePages: string[];
}

/**
 * DTO for copying permissions from one role to another
 */
export class CopyPermissionsDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Source role ID to copy from',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4', { message: 'Source role ID must be a valid UUID' })
  sourceRoleId: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Target role ID to copy to',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID('4', { message: 'Target role ID must be a valid UUID' })
  targetRoleId: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether to overwrite existing permissions',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  overwrite?: boolean = false;
}
