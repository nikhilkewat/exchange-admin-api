import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCoinChainDto, UpdateCoinChainDto, CoinChainDto } from '../dto/coin-chains.dto';
import { Prisma } from '@prisma/client';

// Use a more generic type for the where clause
type CoinChainsWhereInput = {
  [key: string]: any;
};

@Injectable()
export class CoinChainsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new coin-chain relationship
   */
  async createCoinChain(createCoinChainDto: CreateCoinChainDto): Promise<CoinChainDto> {
    try {
      // Check if coin exists
      const coin: any = await this.prisma.coins.findUnique({
        where: { id: createCoinChainDto.coin_id },
      });

      if (!coin) {
        throw new BadRequestException(`Coin with ID ${createCoinChainDto.coin_id} not found`);
      }

      // Check if chain exists
      const chain: any = await (this.prisma as any).chain.findUnique({
        where: { id: createCoinChainDto.chain_id },
      });

      if (!chain) {
        throw new BadRequestException(`Chain with ID ${createCoinChainDto.chain_id} not found`);
      }

      // Check if relationship already exists
      const existingRelationship: any = await (this.prisma as any).coin_chains.findFirst({
        where: {
          coin_id: createCoinChainDto.coin_id,
          chain_id: createCoinChainDto.chain_id,
        },
      });

      if (existingRelationship) {
        throw new BadRequestException('This coin-chain relationship already exists');
      }

      // Create the coin-chain relationship
      const coinChain: any = await (this.prisma as any).coin_chains.create({
        data: {
          coin_id: createCoinChainDto.coin_id,
          chain_id: createCoinChainDto.chain_id,
        },
      });

      return this.mapToDto(coinChain);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('This coin-chain relationship already exists');
        }
        throw new BadRequestException('Failed to create coin-chain relationship');
      }
      throw error;
    }
  }

  /**
   * Get all coin-chain relationships with pagination
   */
  async getAllCoinChains(page: number = 1, limit: number = 10, coinId?: string, chainId?: string): Promise<{
    data: CoinChainDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // If limit is 0, return all coin-chains (no pagination)
    const shouldReturnAll = limit === 0;
    
    const skip = shouldReturnAll ? 0 : (page - 1) * limit;
    
    const where: CoinChainsWhereInput = {
      ...(coinId && { coin_id: coinId }),
      ...(chainId && { chain_id: chainId }),
    };

    let coinChains: any[], total: number;
    
    if (shouldReturnAll) {
      // When limit is 0, fetch all coin-chains without pagination
      [coinChains, total] = await Promise.all([
        (this.prisma as any).coin_chains.findMany({
          where,
          orderBy: {
            created_at: 'desc',
          },
        }),
        (this.prisma as any).coin_chains.count({ where }),
      ]);
    } else {
      // Normal pagination
      [coinChains, total] = await Promise.all([
        (this.prisma as any).coin_chains.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: {
            created_at: 'desc',
          },
        }),
        (this.prisma as any).coin_chains.count({ where }),
      ]);
    }

    const data = coinChains.map(coinChain => this.mapToDto(coinChain));

    return {
      data,
      total,
      page: shouldReturnAll ? 1 : page,
      limit: shouldReturnAll ? total : limit,
      totalPages: shouldReturnAll ? 1 : Math.ceil(total / limit),
    };
  }

  /**
   * Get a coin-chain relationship by ID
   */
  async getCoinChainById(id: string): Promise<CoinChainDto> {
    const coinChain: any = await (this.prisma as any).coin_chains.findUnique({
      where: { id },
    });

    if (!coinChain) {
      throw new NotFoundException(`Coin-chain relationship with ID ${id} not found`);
    }

    return this.mapToDto(coinChain);
  }

  /**
   * Update a coin-chain relationship
   */
  async updateCoinChain(id: string, updateCoinChainDto: UpdateCoinChainDto): Promise<CoinChainDto> {
    try {
      // Check if coin-chain relationship exists
      const existingCoinChain: any = await (this.prisma as any).coin_chains.findUnique({
        where: { id },
      });

      if (!existingCoinChain) {
        throw new NotFoundException(`Coin-chain relationship with ID ${id} not found`);
      }

      // Check if new coin exists (if being updated)
      if (updateCoinChainDto.coin_id && updateCoinChainDto.coin_id !== existingCoinChain.coin_id) {
        const coin: any = await this.prisma.coins.findUnique({
          where: { id: updateCoinChainDto.coin_id },
        });

        if (!coin) {
          throw new BadRequestException(`Coin with ID ${updateCoinChainDto.coin_id} not found`);
        }
      }

      // Check if new chain exists (if being updated)
      if (updateCoinChainDto.chain_id && updateCoinChainDto.chain_id !== existingCoinChain.chain_id) {
        const chain: any = await (this.prisma as any).chain.findUnique({
          where: { id: updateCoinChainDto.chain_id },
        });

        if (!chain) {
          throw new BadRequestException(`Chain with ID ${updateCoinChainDto.chain_id} not found`);
        }
      }

      // Check if the new relationship already exists
      if ((updateCoinChainDto.coin_id && updateCoinChainDto.chain_id) &&
          (updateCoinChainDto.coin_id !== existingCoinChain.coin_id || updateCoinChainDto.chain_id !== existingCoinChain.chain_id)) {
        const existingRelationship: any = await (this.prisma as any).coin_chains.findFirst({
          where: {
            coin_id: updateCoinChainDto.coin_id,
            chain_id: updateCoinChainDto.chain_id,
          },
        });

        if (existingRelationship) {
          throw new BadRequestException('This coin-chain relationship already exists');
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (updateCoinChainDto.coin_id !== undefined) updateData.coin_id = updateCoinChainDto.coin_id;
      if (updateCoinChainDto.chain_id !== undefined) updateData.chain_id = updateCoinChainDto.chain_id;

      // Update the coin-chain relationship
      const updatedCoinChain: any = await (this.prisma as any).coin_chains.update({
        where: { id },
        data: updateData,
      });

      return this.mapToDto(updatedCoinChain);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('This coin-chain relationship already exists');
        }
        throw new BadRequestException('Failed to update coin-chain relationship');
      }
      throw error;
    }
  }

  /**
   * Delete a coin-chain relationship
   */
  async deleteCoinChain(id: string): Promise<void> {
    // Check if coin-chain relationship exists
    const existingCoinChain: any = await (this.prisma as any).coin_chains.findUnique({
      where: { id },
    });

    if (!existingCoinChain) {
      throw new NotFoundException(`Coin-chain relationship with ID ${id} not found`);
    }

    // Delete the coin-chain relationship
    await (this.prisma as any).coin_chains.delete({
      where: { id },
    });
  }

  /**
   * Map Prisma Coin_chains model to CoinChainDto
   */
  private mapToDto(coinChain: any): CoinChainDto {
    return {
      id: coinChain.id,
      coin_id: coinChain.coin_id,
      chain_id: coinChain.chain_id,
      created_at: coinChain.created_at,
      updated_at: coinChain.updated_at,
      deleted_at: coinChain.deleted_at,
    };
  }
}