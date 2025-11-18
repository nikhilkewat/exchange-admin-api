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
import { CoinsService } from '../services/coins.service';
import {
  CreateCoinDto,
  UpdateCoinDto,
  CoinDto,
} from '../dto/coins.dto';

@ApiTags('Coins')
@Controller('asset-management/coins')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class CoinsController {
  constructor(private readonly coinsService: CoinsService) {}

  @Post()
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Create a new coin',
    description: 'Create a new cryptocurrency with its details',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Coin created successfully',
    type: CoinDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or coin already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createCoin(
    @Body() createCoinDto: CreateCoinDto,
  ): Promise<CoinDto> {
    return this.coinsService.createCoin(createCoinDto);
  }

  @Get()
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all coins',
    description: 'Retrieve a paginated list of all coins. Pass limit=0 to retrieve all coins without pagination.',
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
    description: 'Items per page (default: 10, pass 0 to get all coins without pagination)',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by coin name or symbol',
    example: 'Bitcoin',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Coins retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/CoinDto',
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
  async getAllCoins(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ): Promise<any> {
    return this.coinsService.getAllCoins(page, limit, search);
  }

  @Get(':id')
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get coin by ID',
    description: 'Retrieve detailed information about a specific coin by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Coin UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Coin retrieved successfully',
    type: CoinDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Coin not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getCoinById(@Param('id') id: string): Promise<CoinDto> {
    return this.coinsService.getCoinById(id);
  }

  @Put(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update coin',
    description: 'Update an existing coin by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Coin UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Coin updated successfully',
    type: CoinDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Coin not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or coin symbol already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async updateCoin(
    @Param('id') id: string,
    @Body() updateCoinDto: UpdateCoinDto,
  ): Promise<CoinDto> {
    return this.coinsService.updateCoin(id, updateCoinDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Delete coin',
    description: 'Soft delete a coin by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Coin UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Coin deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Coin not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async deleteCoin(@Param('id') id: string): Promise<void> {
    return this.coinsService.deleteCoin(id);
  }
}
