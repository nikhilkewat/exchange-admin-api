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
import { ChainService } from '../services/chain.service';
import {
  CreateChainDto,
  UpdateChainDto,
  ChainDto,
} from '../dto/chain.dto';

@ApiTags('Chain')
@Controller('asset-management/chains')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class ChainController {
  constructor(private readonly chainService: ChainService) {}

  @Post()
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Create a new chain',
    description: 'Create a new blockchain with its details',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Chain created successfully',
    type: ChainDto,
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
  async createChain(
    @Body() createChainDto: CreateChainDto,
  ): Promise<ChainDto> {
    return this.chainService.createChain(createChainDto);
  }

  @Get()
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all chains',
    description: 'Retrieve a paginated list of all chains. Pass limit=0 to retrieve all chains without pagination.',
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
    description: 'Items per page (default: 10, pass 0 to get all chains without pagination)',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by chain name or chain ID',
    example: 'Ethereum',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Chains retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/ChainDto',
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
  async getAllChains(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ): Promise<any> {
    return this.chainService.getAllChains(page, limit, search);
  }

  @Get(':id')
  @Permissions([{ page: 'asset-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get chain by ID',
    description: 'Retrieve detailed information about a specific chain by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Chain UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Chain retrieved successfully',
    type: ChainDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Chain not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getChainById(@Param('id') id: string): Promise<ChainDto> {
    return this.chainService.getChainById(id);
  }

  @Put(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update chain',
    description: 'Update an existing chain by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Chain UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Chain updated successfully',
    type: ChainDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Chain not found',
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
  async updateChain(
    @Param('id') id: string,
    @Body() updateChainDto: UpdateChainDto,
  ): Promise<ChainDto> {
    return this.chainService.updateChain(id, updateChainDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'asset-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Delete chain',
    description: 'Delete a chain by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Chain UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Chain deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Chain not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async deleteChain(@Param('id') id: string): Promise<void> {
    return this.chainService.deleteChain(id);
  }
}