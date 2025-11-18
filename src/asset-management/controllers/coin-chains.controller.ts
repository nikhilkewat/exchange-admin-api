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
import { CoinChainsService } from '../services/coin-chains.service';
import {
  CreateCoinChainDto,
  UpdateCoinChainDto,
  CoinChainDto,
} from '../dto/coin-chains.dto';

@ApiTags('Coin Chains')
@Controller('asset-management/coin-chains')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class CoinChainsController {
  constructor(private readonly coinChainsService: CoinChainsService) {}

  @Post()
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Create a new coin-chain relationship',
    description: 'Create a new relationship between a coin and a chain',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Coin-chain relationship created successfully',
    type: CoinChainDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or relationship already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createCoinChain(
    @Body() createCoinChainDto: CreateCoinChainDto,
  ): Promise<CoinChainDto> {
    return this.coinChainsService.createCoinChain(createCoinChainDto);
  }

  @Get()
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all coin-chain relationships',
    description: 'Retrieve a paginated list of all coin-chain relationships. Pass limit=0 to retrieve all relationships without pagination.',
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
    description: 'Items per page (default: 10, pass 0 to get all relationships without pagination)',
    example: 10,
  })
  @ApiQuery({
    name: 'coinId',
    required: false,
    type: String,
    description: 'Filter by coin ID',
    example: 'uuid-v4-string',
  })
  @ApiQuery({
    name: 'chainId',
    required: false,
    type: String,
    description: 'Filter by chain ID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Coin-chain relationships retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/CoinChainDto',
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
  async getAllCoinChains(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('coinId') coinId?: string,
    @Query('chainId') chainId?: string,
  ): Promise<any> {
    return this.coinChainsService.getAllCoinChains(page, limit, coinId, chainId);
  }

  @Get(':id')
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get coin-chain relationship by ID',
    description: 'Retrieve detailed information about a specific coin-chain relationship by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Coin-chain relationship UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Coin-chain relationship retrieved successfully',
    type: CoinChainDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Coin-chain relationship not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getCoinChainById(@Param('id') id: string): Promise<CoinChainDto> {
    return this.coinChainsService.getCoinChainById(id);
  }

  @Put(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update coin-chain relationship',
    description: 'Update an existing coin-chain relationship by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Coin-chain relationship UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Coin-chain relationship updated successfully',
    type: CoinChainDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Coin-chain relationship not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or relationship already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async updateCoinChain(
    @Param('id') id: string,
    @Body() updateCoinChainDto: UpdateCoinChainDto,
  ): Promise<CoinChainDto> {
    return this.coinChainsService.updateCoinChain(id, updateCoinChainDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Delete coin-chain relationship',
    description: 'Delete a coin-chain relationship by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Coin-chain relationship UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Coin-chain relationship deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Coin-chain relationship not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async deleteCoinChain(@Param('id') id: string): Promise<void> {
    return this.coinChainsService.deleteCoinChain(id);
  }
}