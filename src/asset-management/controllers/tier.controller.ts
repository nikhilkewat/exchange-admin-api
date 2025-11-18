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
import { TierService } from '../services/tier.service';
import {
  CreateTierDto,
  UpdateTierDto,
  TierDto,
} from '../dto/tier.dto';

@ApiTags('Tiers')
@Controller('asset-management/tiers')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class TierController {
  constructor(private readonly tierService: TierService) {}

  @Post()
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Create a new tier',
    description: 'Create a new tier with its details',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tier created successfully',
    type: TierDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createTier(
    @Body() createTierDto: CreateTierDto,
  ): Promise<TierDto> {
    return this.tierService.createTier(createTierDto);
  }

  @Get()
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all tiers',
    description: 'Retrieve a paginated list of all tiers. Pass limit=0 to retrieve all tiers without pagination.',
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
    description: 'Items per page (default: 10, pass 0 to get all tiers without pagination)',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by tier name',
    example: 'Silver',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tiers retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/TierDto',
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
  async getAllTiers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ): Promise<any> {
    return this.tierService.getAllTiers(page, limit, search);
  }

  @Get(':id')
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get tier by ID',
    description: 'Retrieve detailed information about a specific tier by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Tier UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tier retrieved successfully',
    type: TierDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tier not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getTierById(@Param('id') id: string): Promise<TierDto> {
    return this.tierService.getTierById(id);
  }

  @Put(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update tier',
    description: 'Update an existing tier by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Tier UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tier updated successfully',
    type: TierDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tier not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async updateTier(
    @Param('id') id: string,
    @Body() updateTierDto: UpdateTierDto,
  ): Promise<TierDto> {
    return this.tierService.updateTier(id, updateTierDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Delete tier',
    description: 'Delete a tier by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Tier UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Tier deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Tier not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async deleteTier(@Param('id') id: string): Promise<void> {
    return this.tierService.deleteTier(id);
  }
}