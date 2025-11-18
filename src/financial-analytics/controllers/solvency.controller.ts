import { Controller, Get, UseGuards, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { SolvencyService } from '../services/solvency.service';
import { SolvencyDto } from '../dto/solvency.dto';

@ApiTags('Financial Analytics - Solvency')
@Controller('financial-analytics/solvency')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class SolvencyController {
  constructor(
    private readonly solvencyService: SolvencyService,
  ) {}

  @Get()
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get exchange solvency information',
    description:
      'Retrieve comprehensive solvency information including total liabilities (user deposits), total assets (exchange balances from Fireblocks), and solvency ratios for each asset.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Solvency information retrieved successfully',
    type: SolvencyDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getSolvency(): Promise<SolvencyDto> {
    return await this.solvencyService.getSolvency();
  }
}