import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
  Param,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { AuditService } from './audit.service';
import { AuditLogQueryDto } from './dto/audit.dto';

@ApiTags('Audit')
@Controller('audit')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Permissions([{ page: 'audit', action: 'canview' }])
  @ApiOperation({
    summary: 'Get audit logs',
    description: 'Retrieve audit logs with pagination',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Audit logs retrieved successfully',
  })
  async getAuditLogs(
    @Query(ValidationPipe) queryDto: AuditLogQueryDto,
  ) {
    return this.auditService.getAuditLogs(queryDto.page, queryDto.limit);
  }

  @Get('user/:userId')
  @Permissions([{ page: 'audit', action: 'canview' }])
  @ApiOperation({
    summary: 'Get audit logs for a specific user',
    description: 'Retrieve audit logs for a specific user with pagination',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'User audit logs retrieved successfully',
  })
  async getUserAuditLogs(
    @Param('userId') userId: string,
    @Query(ValidationPipe) queryDto: AuditLogQueryDto,
  ) {
    return this.auditService.getUserAuditLogs(userId, queryDto.page, queryDto.limit);
  }

  @Get('my-logs')
  @Permissions([{ page: 'audit', action: 'canview' }])
  @ApiOperation({
    summary: 'Get current user audit logs',
    description: 'Retrieve audit logs for the currently authenticated user',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Current user audit logs retrieved successfully',
  })
  async getMyAuditLogs(
    @Request() req,
    @Query(ValidationPipe) queryDto: AuditLogQueryDto,
  ) {
    const userId = req.user.id;
    return this.auditService.getUserAuditLogs(userId, queryDto.page, queryDto.limit);
  }
}