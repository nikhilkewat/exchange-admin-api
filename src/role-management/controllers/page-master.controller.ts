import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { PageMasterService } from '../services/page-master.service';
import {
  CreatePageDto,
  UpdatePageDto,
  PageResponseDto,
  PageHierarchyDto,
  PagePermissionStatsDto,
} from '../dto/page-master.dto';
import { ApiPaginationQuery, createPaginatedResponseSchema } from '../schemas/pagination.schema';
import { PaginatedResponseDto, PaginationDto } from '../dto/role.dto';

@ApiTags('Role Management - Pages')
@Controller('role-management/pages')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class PageMasterController {
  constructor(private readonly pageMasterService: PageMasterService) {}

  @Post()
  @Permissions([{ page: 'page-management', action: 'canadd' }])
  @ApiOperation({
    summary: 'Create a new page/module',
    description:
      'Create a new page or module in the system. Pages are used for permission management.',
  })
  @ApiBody({ type: CreatePageDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Page created successfully',
    type: PageResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Page name already exists',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        message: {
          type: 'string',
          example: "Page 'User Management' already exists",
        },
        error: { type: 'string', example: 'Conflict' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Parent page not found (if parentId provided)',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createPage(
    @Body() createPageDto: CreatePageDto,
  ): Promise<PageResponseDto> {
    return this.pageMasterService.createPage(createPageDto);
  }

  @Get()
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all pages with pagination',
    description:
      'Retrieve a paginated list of all pages/modules. Includes permission and role counts.',
  })
  @ApiPaginationQuery()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pages retrieved successfully',
    schema: createPaginatedResponseSchema(
      '#/components/schemas/PageMasterDto',
      'Paginated list of pages with metadata',
      {
        total: 25,
        page: 1,
        limit: 10,
        totalPages: 3,
        hasNext: true,
        hasPrev: false,
      },
    ),
  })
  async getAllPages(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<PageResponseDto>> {
    return this.pageMasterService.getAllPages(paginationDto);
  }

  @Get('hierarchy')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get page hierarchy',
    description:
      'Retrieve the complete hierarchical structure of pages/modules.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Page hierarchy retrieved successfully',
    schema: {
      type: 'array',
      items: { $ref: '#/components/schemas/PageHierarchyDto' },
    },
  })
  async getPageHierarchy(): Promise<PageHierarchyDto[]> {
    return this.pageMasterService.getPageHierarchy();
  }

  @Get('root')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get root pages',
    description: 'Retrieve all pages that have no parent (root level pages).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Root pages retrieved successfully',
    schema: {
      type: 'array',
      items: { $ref: '#/components/schemas/PageMasterDto' },
    },
  })
  async getRootPages(): Promise<PageResponseDto[]> {
    return this.pageMasterService.getRootPages();
  }

  @Get('search')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Search pages',
    description: 'Search pages by name with pagination support.',
  })
  @ApiQuery({
    name: 'q',
    description: 'Search term',
    example: 'user',
    required: true,
  })
  @ApiPaginationQuery()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Search results retrieved successfully',
    schema: createPaginatedResponseSchema(
      '#/components/schemas/PageMasterDto',
      'Paginated search results',
      {
        total: 5,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    ),
  })
  async searchPages(
    @Query('q') searchTerm: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<PageResponseDto>> {
    return this.pageMasterService.searchPages(searchTerm, paginationDto);
  }

  @Get('parent/:parentId')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get pages by parent',
    description: 'Retrieve all child pages of a specific parent page.',
  })
  @ApiParam({
    name: 'parentId',
    description: 'Parent page main ID',
    example: '1',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Child pages retrieved successfully',
    schema: {
      type: 'array',
      items: { $ref: '#/components/schemas/PageMasterDto' },
    },
  })
  async getPagesByParent(
    @Param('parentId') parentId: string,
  ): Promise<PageResponseDto[]> {
    return this.pageMasterService.getPagesByParent(parseInt(parentId));
  }

  @Get(':id')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get page by ID',
    description:
      'Retrieve detailed information about a specific page by its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Page UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Page retrieved successfully',
    type: PageResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Page not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Page with ID uuid not found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async getPageById(@Param('id') id: string): Promise<PageResponseDto> {
    return this.pageMasterService.getPageById(id);
  }

  @Put(':id')
  @Permissions([{ page: 'page-management', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update page',
    description:
      'Update an existing page/module. Can modify name and parent relationship.',
  })
  @ApiParam({
    name: 'id',
    description: 'Page UUID',
    example: 'uuid-v4-string',
  })
  @ApiBody({ type: UpdatePageDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Page updated successfully',
    type: PageResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Page or parent page not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Page name already exists',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Page cannot be its own parent',
  })
  async updatePage(
    @Param('id') id: string,
    @Body() updatePageDto: UpdatePageDto,
  ): Promise<PageResponseDto> {
    return this.pageMasterService.updatePage(id, updatePageDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'page-management', action: 'candelete' }])
  @ApiOperation({
    summary: 'Delete page',
    description:
      'Delete a page/module. Cannot delete if page has children or assigned permissions.',
  })
  @ApiParam({
    name: 'id',
    description: 'Page UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Page deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: "Page 'User Management' deleted successfully",
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Page not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot delete page - has children or permissions assigned',
  })
  async deletePage(@Param('id') id: string): Promise<{ message: string }> {
    return this.pageMasterService.deletePage(id);
  }

  @Get(':id/permissions-stats')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get page permission statistics',
    description:
      'Get detailed statistics about permissions assigned to a specific page.',
  })
  @ApiParam({
    name: 'id',
    description: 'Page UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Permission statistics retrieved successfully',
    type: PagePermissionStatsDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Page not found',
  })
  async getPagePermissionStats(
    @Param('id') id: string,
  ): Promise<PagePermissionStatsDto> {
    return this.pageMasterService.getPagePermissionStats(id);
  }

  @Get('statistics/overview')
  @Permissions([{ page: 'page-management', action: 'canview' }])
  @ApiOperation({
    summary: 'Get page statistics',
    description: 'Retrieve comprehensive statistics about pages in the system.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalPages: { type: 'number', example: 25 },
        rootPages: { type: 'number', example: 5 },
        pagesWithPermissions: { type: 'number', example: 20 },
        mostAccessedPages: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', example: 'User Management' },
              permissionCount: { type: 'number', example: 15 },
            },
          },
        },
      },
    },
  })
  async getPageStatistics() {
    return this.pageMasterService.getPageStatistics();
  }
}
