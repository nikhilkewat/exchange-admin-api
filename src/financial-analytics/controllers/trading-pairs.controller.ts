import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { TradingPairsService } from '../services/trading-pairs.service';
import {
  CreateTradingPairDto,
  UpdateTradingPairDto,
  TradingPairDto,
} from '../dto/trading-pairs.dto';

@ApiTags('Trading Pairs')
@Controller('financial-analytics/trading-pairs')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class TradingPairsController {
  constructor(private readonly tradingPairsService: TradingPairsService) {}

  @Post()
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Create a new trading pair',
    description: 'Create a new trading pair with base and quote coins',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Trading pair created successfully',
    type: TradingPairDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or trading pair already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createTradingPair(
    @Body() createTradingPairDto: CreateTradingPairDto,
  ): Promise<TradingPairDto> {
    return this.tradingPairsService.createTradingPair(createTradingPairDto);
  }

  @Get()
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all trading pairs',
    description: 'Retrieve a paginated list of all trading pairs',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by trading pair name',
    example: 'BTC/USDT',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Trading pairs retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/TradingPairDto',
          },
        },
        total: { type: 'number', example: 100 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 10 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getAllTradingPairs(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ): Promise<any> {
    return this.tradingPairsService.getAllTradingPairs(page, limit, search);
  }

  @Get(':id')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get trading pair by ID',
    description: 'Retrieve detailed information about a specific trading pair by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Trading pair retrieved successfully',
    type: TradingPairDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getTradingPairById(@Param('id') id: string): Promise<TradingPairDto> {
    return this.tradingPairsService.getTradingPairById(id);
  }

  @Put(':id')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update trading pair',
    description: 'Update an existing trading pair by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Trading pair updated successfully',
    type: TradingPairDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or trading pair name already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async updateTradingPair(
    @Param('id') id: string,
    @Body() updateTradingPairDto: UpdateTradingPairDto,
  ): Promise<TradingPairDto> {
    return this.tradingPairsService.updateTradingPair(id, updateTradingPairDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Delete trading pair',
    description: 'Soft delete a trading pair by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Trading pair deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async deleteTradingPair(@Param('id') id: string): Promise<void> {
    return this.tradingPairsService.deleteTradingPair(id);
  }

  @Post(':id/maintenance/enable')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Enable maintenance mode',
    description: 'Temporarily disable trading on a specific market (maintenance mode)',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Maintenance mode enabled successfully',
    type: TradingPairDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async enableMaintenanceMode(@Param('id') id: string): Promise<TradingPairDto> {
    return this.tradingPairsService.enableMaintenanceMode(id);
  }

  @Post(':id/maintenance/disable')
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Disable maintenance mode',
    description: 'Re-enable trading on a specific market (exit maintenance mode)',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Maintenance mode disabled successfully',
    type: TradingPairDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async disableMaintenanceMode(@Param('id') id: string): Promise<TradingPairDto> {
    return this.tradingPairsService.disableMaintenanceMode(id);
  }

  @Get(':id/maintenance')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Check maintenance mode status',
    description: 'Check if a specific trading pair is in maintenance mode',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Maintenance mode status retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        isInMaintenance: {
          type: 'boolean',
          example: true,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async isMaintenanceMode(@Param('id') id: string): Promise<{ isInMaintenance: boolean }> {
    const isInMaintenance = await this.tradingPairsService.isMaintenanceMode(id);
    return { isInMaintenance };
  }

  @Get(':id/volume-24h')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get 24-hour volume and fees for a trading pair',
    description: 'Retrieve 24-hour trading volume and fees for a specific trading pair',
  })
  @ApiParam({
    name: 'id',
    description: 'Trading pair UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '24-hour volume and fees retrieved successfully',
    type: TradingPairDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trading pair not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getTradingPairVolume24h(@Param('id') id: string): Promise<any> {
    return this.tradingPairsService.getTradingPairVolume24h(id);
  }

  @Get('volume-24h')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get 24-hour volume and fees for all trading pairs',
    description: 'Retrieve 24-hour trading volume and fees for all trading pairs',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '24-hour volume and fees for all trading pairs retrieved successfully',
    type: [TradingPairDto],
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getAllTradingPairsVolume24h(): Promise<any[]> {
    return this.tradingPairsService.getAllTradingPairsVolume24h();
  }
}