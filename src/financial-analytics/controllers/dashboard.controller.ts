import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from '../services/dashboard.service';
import { AdminDashboardDto, AnalyticsDataDto, TimeGranularity } from '../dto/dashboard.dto';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('admin-metrics')
  @ApiOperation({ summary: 'Get admin dashboard metrics' })
  @ApiResponse({
    status: 200,
    description: 'Returns all admin dashboard metrics',
    type: AdminDashboardDto,
  })
  @Permissions([{ page: 'dashboard', action: 'canview' },{ page: 'Dashboard', action: 'canview' }])
  async getAdminDashboardMetrics(): Promise<AdminDashboardDto> {
    return await this.dashboardService.getAdminDashboardMetrics();
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get analytics data for user growth, trading volume, and deposit/withdrawal' })
  @ApiQuery({
    name: 'granularity',
    required: false,
    enum: TimeGranularity,
    description: 'Time granularity for the data (daily, monthly, yearly)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns analytics data based on the specified granularity',
    type: AnalyticsDataDto,
  })
  @Permissions([{ page: 'dashboard', action: 'canview' }, { page: 'Dashboard', action: 'canview' }])
  async getAnalyticsData(
    @Query('granularity') granularity: TimeGranularity = TimeGranularity.DAILY
  ): Promise<AnalyticsDataDto> {
    return await this.dashboardService.getAnalyticsData(granularity);
  }
}