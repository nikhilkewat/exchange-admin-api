import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsInt, Min } from 'class-validator';

export class AuditLogQueryDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number',
    minimum: 1,
    default: 1,
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Items per page',
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number = 10;
}

export class AuditLogDto {
  @ApiProperty({ example: 'uuid-v4', description: 'Unique identifier for the audit log entry' })
  id: string;

  @ApiProperty({ example: 'user-uuid', description: 'User ID associated with the action', required: false })
  userId?: string;

  @ApiProperty({ example: 'GET /users', description: 'Action performed' })
  action: string;

  @ApiProperty({ example: 'GET', description: 'HTTP method' })
  method: string;

  @ApiProperty({ example: '/users', description: 'URL endpoint' })
  url: string;

  @ApiProperty({ example: 'Mozilla/5.0...', description: 'User agent string', required: false })
  userAgent?: string;

  @ApiProperty({ example: '127.0.0.1', description: 'IP address of the request', required: false })
  ipAddress?: string;

  @ApiProperty({ example: 200, description: 'HTTP status code', required: false })
  statusCode?: number;

  @ApiProperty({ example: '{"id": "user-uuid"}', description: 'Request body (truncated)', required: false })
  requestBody?: string;

  @ApiProperty({ example: '{"success": true}', description: 'Response body (truncated)', required: false })
  responseBody?: string;

  @ApiProperty({ example: 45, description: 'Response time in milliseconds', required: false })
  responseTime?: number;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z', description: 'Timestamp of the action' })
  timestamp: Date;
}

export class PaginatedAuditLogsDto {
  @ApiProperty({ type: [AuditLogDto], description: 'Array of audit log entries' })
  data: AuditLogDto[];

  @ApiProperty({ example: 100, description: 'Total number of audit log entries' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 10, description: 'Number of items per page' })
  limit: number;

  @ApiProperty({ example: 10, description: 'Total number of pages' })
  totalPages: number;
}