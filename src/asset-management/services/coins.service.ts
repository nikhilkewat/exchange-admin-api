import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCoinDto, UpdateCoinDto, CoinDto } from '../dto/coins.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class CoinsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new coin
   */
  async createCoin(createCoinDto: CreateCoinDto): Promise<CoinDto> {
    try {
      // Check if a coin with the same symbol already exists
      const existingCoin = await this.prisma.coins.findFirst({
        where: {
          symbol: createCoinDto.symbol,
          deletedAt: null,
        },
      });

      if (existingCoin) {
        throw new BadRequestException('A coin with this symbol already exists');
      }

      // Create the coin
      const coin = await this.prisma.coins.create({
        data: {
          name: createCoinDto.name,
          symbol: createCoinDto.symbol,
          priceUsd: createCoinDto.priceUsd,
          percentChange24h: createCoinDto.percentChange24h,
          percentChange1h: createCoinDto.percentChange1h,
          percentChange7d: createCoinDto.percentChange7d,
          priceBtc: createCoinDto.priceBtc,
          volume24: createCoinDto.volume24,
          marketCapUsd: createCoinDto.marketCapUsd,
          rank: createCoinDto.rank,
          isVisible: createCoinDto.isVisible,
          blockchainKey: createCoinDto.blockchainKey,
          chain: createCoinDto.chain,
          contractAddress: createCoinDto.contractAddress,
          depositFee: createCoinDto.depositFee,
          minDepositAmount: createCoinDto.minDepositAmount,
          minWithdrawAmount: createCoinDto.minWithdrawAmount,
          precision: createCoinDto.precision,
          withdrawFee: createCoinDto.withdrawFee,
        },
      });

      return this.mapToDto(coin);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('A coin with this symbol already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Get all coins with pagination
   */
  async getAllCoins(page: number = 1, limit: number = 10, search?: string): Promise<{
    data: CoinDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // If limit is 0, return all coins (no pagination)
    const shouldReturnAll = limit === 0;
    
    const skip = shouldReturnAll ? 0 : (page - 1) * limit;
    
    const where: Prisma.CoinsWhereInput = {
      deletedAt: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { symbol: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    let coins, total;
    
    if (shouldReturnAll) {
      // When limit is 0, fetch all coins without pagination
      [coins, total] = await Promise.all([
        this.prisma.coins.findMany({
          where,
          orderBy: {
            createdAt: 'desc',
          },
        }),
        this.prisma.coins.count({ where }),
      ]);
    } else {
      // Normal pagination
      [coins, total] = await Promise.all([
        this.prisma.coins.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: {
            createdAt: 'desc',
          },
        }),
        this.prisma.coins.count({ where }),
      ]);
    }

    const data = coins.map(coin => this.mapToDto(coin));

    return {
      data,
      total,
      page: shouldReturnAll ? 1 : page,
      limit: shouldReturnAll ? total : limit,
      totalPages: shouldReturnAll ? 1 : Math.ceil(total / limit),
    };
  }

  /**
   * Get a coin by ID
   */
  async getCoinById(id: string): Promise<CoinDto> {
    const coin = await this.prisma.coins.findUnique({
      where: { id },
    });

    if (!coin || coin.deletedAt !== null) {
      throw new NotFoundException(`Coin with ID ${id} not found`);
    }

    return this.mapToDto(coin);
  }

  /**
   * Update a coin
   */
  async updateCoin(id: string, updateCoinDto: UpdateCoinDto): Promise<CoinDto> {
    try {
      // Check if coin exists
      const existingCoin = await this.prisma.coins.findUnique({
        where: { id },
      });

      if (!existingCoin || existingCoin.deletedAt !== null) {
        throw new NotFoundException(`Coin with ID ${id} not found`);
      }

      // Check if symbol is being updated and if it already exists
      if (updateCoinDto.symbol && updateCoinDto.symbol !== existingCoin.symbol) {
        const duplicateCoin = await this.prisma.coins.findFirst({
          where: {
            symbol: updateCoinDto.symbol,
            deletedAt: null,
            id: { not: id },
          },
        });

        if (duplicateCoin) {
          throw new BadRequestException('A coin with this symbol already exists');
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (updateCoinDto.name !== undefined) updateData.name = updateCoinDto.name;
      if (updateCoinDto.symbol !== undefined) updateData.symbol = updateCoinDto.symbol;
      if (updateCoinDto.priceUsd !== undefined) updateData.priceUsd = updateCoinDto.priceUsd;
      if (updateCoinDto.percentChange24h !== undefined) updateData.percentChange24h = updateCoinDto.percentChange24h;
      if (updateCoinDto.percentChange1h !== undefined) updateData.percentChange1h = updateCoinDto.percentChange1h;
      if (updateCoinDto.percentChange7d !== undefined) updateData.percentChange7d = updateCoinDto.percentChange7d;
      if (updateCoinDto.priceBtc !== undefined) updateData.priceBtc = updateCoinDto.priceBtc;
      if (updateCoinDto.volume24 !== undefined) updateData.volume24 = updateCoinDto.volume24;
      if (updateCoinDto.marketCapUsd !== undefined) updateData.marketCapUsd = updateCoinDto.marketCapUsd;
      if (updateCoinDto.rank !== undefined) updateData.rank = updateCoinDto.rank;
      if (updateCoinDto.isVisible !== undefined) updateData.isVisible = updateCoinDto.isVisible;
      if (updateCoinDto.blockchainKey !== undefined) updateData.blockchainKey = updateCoinDto.blockchainKey;
      if (updateCoinDto.chain !== undefined) updateData.chain = updateCoinDto.chain;
      if (updateCoinDto.contractAddress !== undefined) updateData.contractAddress = updateCoinDto.contractAddress;
      if (updateCoinDto.depositFee !== undefined) updateData.depositFee = updateCoinDto.depositFee;
      if (updateCoinDto.minDepositAmount !== undefined) updateData.minDepositAmount = updateCoinDto.minDepositAmount;
      if (updateCoinDto.minWithdrawAmount !== undefined) updateData.minWithdrawAmount = updateCoinDto.minWithdrawAmount;
      if (updateCoinDto.precision !== undefined) updateData.precision = updateCoinDto.precision;
      if (updateCoinDto.withdrawFee !== undefined) updateData.withdrawFee = updateCoinDto.withdrawFee;

      // Update the coin
      const updatedCoin = await this.prisma.coins.update({
        where: { id },
        data: updateData,
      });

      return this.mapToDto(updatedCoin);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('A coin with this symbol already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Delete a coin
   */
  async deleteCoin(id: string): Promise<void> {
    // Check if coin exists
    const existingCoin = await this.prisma.coins.findUnique({
      where: { id },
    });

    if (!existingCoin || existingCoin.deletedAt !== null) {
      throw new NotFoundException(`Coin with ID ${id} not found`);
    }

    // Soft delete the coin
    await this.prisma.coins.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  /**
   * Map Prisma Coins model to CoinDto
   */
  private mapToDto(coin: any): CoinDto {
    return {
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      priceUsd: coin.priceUsd,
      percentChange24h: coin.percentChange24h,
      percentChange1h: coin.percentChange1h,
      percentChange7d: coin.percentChange7d,
      priceBtc: coin.priceBtc,
      volume24: coin.volume24,
      marketCapUsd: coin.marketCapUsd,
      rank: coin.rank,
      isVisible: coin.isVisible,
      blockchainKey: coin.blockchainKey,
      chain: coin.chain,
      contractAddress: coin.contractAddress,
      depositFee: coin.depositFee,
      minDepositAmount: coin.minDepositAmount,
      minWithdrawAmount: coin.minWithdrawAmount,
      precision: coin.precision,
      withdrawFee: coin.withdrawFee,
      createdAt: coin.createdAt,
      updatedAt: coin.updatedAt,
      deletedAt: coin.deletedAt,
    };
  }
}