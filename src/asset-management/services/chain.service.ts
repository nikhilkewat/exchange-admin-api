import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChainDto, UpdateChainDto, ChainDto } from '../dto/chain.dto';
import { Prisma } from '@prisma/client';

// Use a more generic type for the where clause
type ChainWhereInput = {
  [key: string]: any;
};

@Injectable()
export class ChainService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new chain
   */
  async createChain(createChainDto: CreateChainDto): Promise<ChainDto> {
    try {
      // Create the chain
      const chain: any = await (this.prisma as any).chain.create({
        data: {
          chain_name: createChainDto.chain_name,
          chain_id: createChainDto.chain_id,
          trade_confirmation: createChainDto.trade_confirmation ? BigInt(createChainDto.trade_confirmation) : undefined,
          withdrawl_confirmation: createChainDto.withdrawl_confirmation,
          block_explorer_url: createChainDto.block_explorer_url,
          chain_rpc_url: createChainDto.chain_rpc_url,
        },
      });

      return this.mapToDto(chain);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Failed to create chain');
      }
      throw error;
    }
  }

  /**
   * Get all chains with pagination
   */
  async getAllChains(page: number = 1, limit: number = 10, search?: string): Promise<{
    data: ChainDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // If limit is 0, return all chains (no pagination)
    const shouldReturnAll = limit === 0;
    
    const skip = shouldReturnAll ? 0 : (page - 1) * limit;
    
    const where: ChainWhereInput = {
      ...(search && {
        OR: [
          { chain_name: { contains: search, mode: 'insensitive' } },
          { chain_id: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    let chains: any[], total: number;
    
    if (shouldReturnAll) {
      // When limit is 0, fetch all chains without pagination
      [chains, total] = await Promise.all([
        (this.prisma as any).chain.findMany({
          where,
          orderBy: {
            created_at: 'desc',
          },
        }),
        (this.prisma as any).chain.count({ where }),
      ]);
    } else {
      // Normal pagination
      [chains, total] = await Promise.all([
        (this.prisma as any).chain.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: {
            created_at: 'desc',
          },
        }),
        (this.prisma as any).chain.count({ where }),
      ]);
    }

    const data = chains.map(chain => this.mapToDto(chain));

    return {
      data,
      total,
      page: shouldReturnAll ? 1 : page,
      limit: shouldReturnAll ? total : limit,
      totalPages: shouldReturnAll ? 1 : Math.ceil(total / limit),
    };
  }

  /**
   * Get a chain by ID
   */
  async getChainById(id: string): Promise<ChainDto> {
    const chain: any = await (this.prisma as any).chain.findUnique({
      where: { id },
    });

    if (!chain) {
      throw new NotFoundException(`Chain with ID ${id} not found`);
    }

    return this.mapToDto(chain);
  }

  /**
   * Update a chain
   */
  async updateChain(id: string, updateChainDto: UpdateChainDto): Promise<ChainDto> {
    try {
      // Check if chain exists
      const existingChain: any = await (this.prisma as any).chain.findUnique({
        where: { id },
      });

      if (!existingChain) {
        throw new NotFoundException(`Chain with ID ${id} not found`);
      }

      // Prepare update data
      const updateData: any = {};
      if (updateChainDto.chain_name !== undefined) updateData.chain_name = updateChainDto.chain_name;
      if (updateChainDto.chain_id !== undefined) updateData.chain_id = updateChainDto.chain_id;
      if (updateChainDto.trade_confirmation !== undefined) updateData.trade_confirmation = BigInt(updateChainDto.trade_confirmation);
      if (updateChainDto.withdrawl_confirmation !== undefined) updateData.withdrawl_confirmation = updateChainDto.withdrawl_confirmation;
      if (updateChainDto.block_explorer_url !== undefined) updateData.block_explorer_url = updateChainDto.block_explorer_url;
      if (updateChainDto.chain_rpc_url !== undefined) updateData.chain_rpc_url = updateChainDto.chain_rpc_url;

      // Update the chain
      const updatedChain: any = await (this.prisma as any).chain.update({
        where: { id },
        data: updateData,
      });

      return this.mapToDto(updatedChain);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Failed to update chain');
      }
      throw error;
    }
  }

  /**
   * Delete a chain
   */
  async deleteChain(id: string): Promise<void> {
    // Check if chain exists
    const existingChain: any = await (this.prisma as any).chain.findUnique({
      where: { id },
    });

    if (!existingChain) {
      throw new NotFoundException(`Chain with ID ${id} not found`);
    }

    // Delete the chain
    await (this.prisma as any).chain.delete({
      where: { id },
    });
  }

  /**
   * Map Prisma Chain model to ChainDto
   */
  private mapToDto(chain: any): ChainDto {
    return {
      id: chain.id,
      chain_name: chain.chain_name,
      chain_id: chain.chain_id,
      trade_confirmation: chain.trade_confirmation ? Number(chain.trade_confirmation) : undefined,
      withdrawl_confirmation: chain.withdrawl_confirmation,
      block_explorer_url: chain.block_explorer_url,
      chain_rpc_url: chain.chain_rpc_url,
      created_at: chain.created_at,
      updated_at: chain.updated_at,
      deleted_at: chain.deleted_at,
    };
  }
}