import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as crypto from 'crypto';
import {
  CreatePageDto,
  UpdatePageDto,
  PageResponseDto,
  PageHierarchyDto,
  PagePermissionStatsDto,
} from '../dto/page-master.dto';
import { PaginationDto, PaginatedResponseDto } from '../dto/role.dto';

@Injectable()
export class PageMasterService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new page/module
   */
  async createPage(createPageDto: CreatePageDto): Promise<PageResponseDto> {
    const { pageName, parentId } = createPageDto;

    // Check if page name already exists
    const existingPage = await this.prisma.pagemaster.findFirst({
      where: {
        pagename: pageName.trim(),
      },
    });

    if (existingPage) {
      throw new ConflictException(`Page '${pageName}' already exists`);
    }

    // Validate parent exists if provided
    if (parentId) {
      const parentPage = await this.prisma.pagemaster.findFirst({
        where: { mainid: parentId },
      });

      if (!parentPage) {
        throw new NotFoundException(
          `Parent page with ID ${parentId} not found`,
        );
      }
    }

    const newPage = await this.prisma.pagemaster.create({
      data: {
        id: crypto.randomUUID(),
        pagename: pageName.trim(),
        parentid: parentId || null,
      },
    });

    return this.mapToPageResponse(newPage);
  }

  /**
   * Get all pages with pagination
   */
  async getAllPages(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<PageResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdat',
      sortOrder = 'desc',
    } = paginationDto;
    const skip = (page - 1) * limit;

    // Validate sortBy field for pagemaster table
    const validSortFields = [
      'pagename',
      'createdat',
      'id',
      'mainid',
      'parentid',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdat';

    const [pages, total] = await Promise.all([
      this.prisma.pagemaster.findMany({
        include: {
          _count: {
            select: {
              roletransaction: {
                where: {
                  isactive: true,
                  isdelete: false,
                },
              },
            },
          },
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.pagemaster.count(),
    ]);

    // Get role counts for each page
    const pagesWithCounts = await Promise.all(
      pages.map(async (page) => {
        const roleCount = await this.prisma.roletransaction.groupBy({
          by: ['roleid'],
          where: {
            pageid: page.id,
            isactive: true,
            isdelete: false,
          },
        });

        return {
          ...this.mapToPageResponse(page),
          permissionCount: page._count.roletransaction,
          roleCount: roleCount.length,
        };
      }),
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data: pagesWithCounts,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get page by ID
   */
  async getPageById(id: string): Promise<PageResponseDto> {
    const page = await this.prisma.pagemaster.findFirst({
      where: { id },
      include: {
        _count: {
          select: {
            roletransaction: {
              where: {
                isactive: true,
                isdelete: false,
              },
            },
          },
        },
      },
    });

    if (!page) {
      throw new NotFoundException(`Page with ID ${id} not found`);
    }

    // Get unique role count
    const roleCount = await this.prisma.roletransaction.groupBy({
      by: ['roleid'],
      where: {
        pageid: id,
        isactive: true,
        isdelete: false,
      },
    });

    return {
      ...this.mapToPageResponse(page),
      permissionCount: page._count.roletransaction,
      roleCount: roleCount.length,
    };
  }

  /**
   * Update page
   */
  async updatePage(
    id: string,
    updatePageDto: UpdatePageDto,
  ): Promise<PageResponseDto> {
    const existingPage = await this.prisma.pagemaster.findFirst({
      where: { id },
    });

    if (!existingPage) {
      throw new NotFoundException(`Page with ID ${id} not found`);
    }

    // Check if new page name already exists (if provided)
    if (updatePageDto.pageName) {
      const conflictingPage = await this.prisma.pagemaster.findFirst({
        where: {
          pagename: updatePageDto.pageName.trim(),
          id: { not: id }, // Exclude current page
        },
      });

      if (conflictingPage) {
        throw new ConflictException(
          `Page '${updatePageDto.pageName}' already exists`,
        );
      }
    }

    // Validate parent exists if provided
    if (updatePageDto.parentId) {
      const parentPage = await this.prisma.pagemaster.findFirst({
        where: { mainid: updatePageDto.parentId },
      });

      if (!parentPage) {
        throw new NotFoundException(
          `Parent page with ID ${updatePageDto.parentId} not found`,
        );
      }

      // Prevent circular reference
      if (updatePageDto.parentId === existingPage.mainid) {
        throw new BadRequestException('Page cannot be its own parent');
      }
    }

    const updatedPage = await this.prisma.pagemaster.update({
      where: { id },
      data: {
        pagename: updatePageDto.pageName?.trim() || existingPage.pagename,
        parentid:
          updatePageDto.parentId !== undefined
            ? updatePageDto.parentId
            : existingPage.parentid,
      },
    });

    return this.mapToPageResponse(updatedPage);
  }

  /**
   * Delete page
   */
  async deletePage(id: string): Promise<{ message: string }> {
    const existingPage = await this.prisma.pagemaster.findFirst({
      where: { id },
    });

    if (!existingPage) {
      throw new NotFoundException(`Page with ID ${id} not found`);
    }

    // Check if page has children
    const childPages = await this.prisma.pagemaster.findMany({
      where: { parentid: existingPage.mainid },
    });

    if (childPages.length > 0) {
      throw new BadRequestException(
        `Cannot delete page '${existingPage.pagename}' as it has ${childPages.length} child page(s). Please delete or reassign child pages first.`,
      );
    }

    // Check if page has permissions
    const existingPermissions = await this.prisma.roletransaction.count({
      where: {
        pageid: id,
        isdelete: false,
      },
    });

    if (existingPermissions > 0) {
      throw new BadRequestException(
        `Cannot delete page '${existingPage.pagename}' as it has ${existingPermissions} permission(s) assigned. Please remove all permissions first.`,
      );
    }

    await this.prisma.pagemaster.delete({
      where: { id },
    });

    return { message: `Page '${existingPage.pagename}' deleted successfully` };
  }

  /**
   * Get page hierarchy
   */
  async getPageHierarchy(): Promise<PageHierarchyDto[]> {
    const allPages = await this.prisma.pagemaster.findMany({
      orderBy: [{ parentid: 'asc' }, { mainid: 'asc' }],
    });

    // Build hierarchy
    const pageMap = new Map<number, PageHierarchyDto>();
    const rootPages: PageHierarchyDto[] = [];

    // First pass: create all page objects
    allPages.forEach((page) => {
      const hierarchyPage: PageHierarchyDto = {
        id: page.id,
        pageName: page.pagename || 'Unknown',
        mainId: page.mainid,
        level: 0,
        path: page.pagename || 'Unknown',
        children: [],
      };
      pageMap.set(page.mainid, hierarchyPage);
    });

    // Second pass: build parent-child relationships and calculate levels
    allPages.forEach((page) => {
      const currentPage = pageMap.get(page.mainid)!;

      if (page.parentid) {
        const parentPage = pageMap.get(page.parentid);
        if (parentPage) {
          parentPage.children.push(currentPage);
          currentPage.level = parentPage.level + 1;
          currentPage.path = `${parentPage.path} > ${currentPage.pageName}`;
        } else {
          // Parent not found, treat as root
          rootPages.push(currentPage);
        }
      } else {
        rootPages.push(currentPage);
      }
    });

    return rootPages;
  }

  /**
   * Get pages by parent
   */
  async getPagesByParent(parentId: number): Promise<PageResponseDto[]> {
    const pages = await this.prisma.pagemaster.findMany({
      where: { parentid: parentId },
      include: {
        _count: {
          select: {
            roletransaction: {
              where: {
                isactive: true,
                isdelete: false,
              },
            },
          },
        },
      },
      orderBy: { mainid: 'asc' },
    });

    return pages.map((page) => ({
      ...this.mapToPageResponse(page),
      permissionCount: page._count.roletransaction,
    }));
  }

  /**
   * Get root pages (pages without parent)
   */
  async getRootPages(): Promise<PageResponseDto[]> {
    const pages = await this.prisma.pagemaster.findMany({
      where: { parentid: null },
      include: {
        _count: {
          select: {
            roletransaction: {
              where: {
                isactive: true,
                isdelete: false,
              },
            },
          },
        },
      },
      orderBy: { mainid: 'asc' },
    });

    return pages.map((page) => ({
      ...this.mapToPageResponse(page),
      permissionCount: page._count.roletransaction,
    }));
  }

  /**
   * Get page permission statistics
   */
  async getPagePermissionStats(
    pageId: string,
  ): Promise<PagePermissionStatsDto> {
    const page = await this.prisma.pagemaster.findFirst({
      where: { id: pageId },
    });

    if (!page) {
      throw new NotFoundException(`Page with ID ${pageId} not found`);
    }

    const permissions = await this.prisma.roletransaction.findMany({
      where: {
        pageid: pageId,
        isdelete: false,
        isactive: true,
      },
      include: {
        Roles: true,
      },
    });

    const totalRoles = permissions.length;
    const viewRoles = permissions.filter((p) => p.canview).length;
    const addRoles = permissions.filter((p) => p.canadd).length;
    const updateRoles = permissions.filter((p) => p.canupdate).length;
    const deleteRoles = permissions.filter((p) => p.candelete).length;

    const rolesWithAccess = permissions
      .map((p) => p.Roles.role)
      .filter((role, index, array) => array.indexOf(role) === index); // Remove duplicates

    return {
      pageName: page.pagename || 'Unknown',
      totalRoles,
      viewRoles,
      addRoles,
      updateRoles,
      deleteRoles,
      rolesWithAccess,
    };
  }

  /**
   * Search pages by name
   */
  async searchPages(
    searchTerm: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<PageResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdat',
      sortOrder = 'desc',
    } = paginationDto;
    const skip = (page - 1) * limit;

    // Validate sortBy field for pagemaster table
    const validSortFields = [
      'pagename',
      'createdat',
      'id',
      'mainid',
      'parentid',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdat';

    const [pages, total] = await Promise.all([
      this.prisma.pagemaster.findMany({
        where: {
          pagename: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        include: {
          _count: {
            select: {
              roletransaction: {
                where: {
                  isactive: true,
                  isdelete: false,
                },
              },
            },
          },
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.pagemaster.count({
        where: {
          pagename: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
      }),
    ]);

    const mappedPages = pages.map((page) => ({
      ...this.mapToPageResponse(page),
      permissionCount: page._count.roletransaction,
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      data: mappedPages,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get page statistics
   */
  async getPageStatistics() {
    const [totalPages, rootPages, pagesWithPermissions, mostAccessedPages] =
      await Promise.all([
        this.prisma.pagemaster.count(),
        this.prisma.pagemaster.count({
          where: { parentid: null },
        }),
        this.prisma.pagemaster.count({
          where: {
            roletransaction: {
              some: {
                isactive: true,
                isdelete: false,
              },
            },
          },
        }),
        this.prisma.pagemaster.findMany({
          include: {
            _count: {
              select: {
                roletransaction: {
                  where: {
                    isactive: true,
                    isdelete: false,
                  },
                },
              },
            },
          },
          orderBy: {
            roletransaction: {
              _count: 'desc',
            },
          },
          take: 5,
        }),
      ]);

    return {
      totalPages,
      rootPages,
      pagesWithPermissions,
      mostAccessedPages: mostAccessedPages.map((page) => ({
        name: page.pagename || 'Unknown',
        permissionCount: page._count.roletransaction,
      })),
    };
  }

  /**
   * Map database page to response DTO
   */
  private mapToPageResponse(page: any): PageResponseDto {
    return {
      id: page.id,
      pageName: page.pagename || 'Unknown',
      mainId: page.mainid,
      parentId: page.parentid,
      createdAt: page.createdat,
    };
  }
}
