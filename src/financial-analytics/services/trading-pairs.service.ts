import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';
import { CreateTradingPairDto, UpdateTradingPairDto, TradingPairDto } from '../dto/trading-pairs.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TradingPairsService {
  constructor(
    private prisma: PrismaService,
    private ordersPrisma: OrdersPrismaService
  ) { }

  /**
   * Create a new trading pair
   */
  async createTradingPair(createTradingPairDto: CreateTradingPairDto): Promise<TradingPairDto> {
    try {
      // Check if a trading pair with the same name already exists
      const existingPair = await this.prisma.tradingGroup.findUnique({
        where: {
          name: createTradingPairDto.name,
        },
      });

      if (existingPair) {
        throw new BadRequestException('A trading pair with this name already exists');
      }

      // Check if base and quote coins exist
      const baseCoin = await this.prisma.coins.findUnique({
        where: {
          id: createTradingPairDto.baseCoinId,
        },
      });

      const quoteCoin = await this.prisma.coins.findUnique({
        where: {
          id: createTradingPairDto.quoteCoinId,
        },
      });

      if (!baseCoin) {
        throw new BadRequestException('Base coin not found');
      }

      if (!quoteCoin) {
        throw new BadRequestException('Quote coin not found');
      }

      // Create the trading pair
      const tradingPair = await this.prisma.tradingGroup.create({
        data: {
          name: createTradingPairDto.name,
          baseCoinId: createTradingPairDto.baseCoinId,
          quoteCoinId: createTradingPairDto.quoteCoinId,
          pricePrecision: createTradingPairDto.pricePrecision,
          amountPrecision: createTradingPairDto.amountPrecision,
          minPrice: createTradingPairDto.minPrice,
          maxprice: createTradingPairDto.maxPrice,
          minAmount: createTradingPairDto.minAmount,
          tradingFees: createTradingPairDto.tradingFees,
          state: createTradingPairDto.state,
        },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      return this.mapToDto(tradingPair);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('A trading pair with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Get all trading pairs with pagination
   */
  async getAllTradingPairs(page: number = 1, limit: number = 10, search?: string): Promise<{
    data: TradingPairDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const where: Prisma.TradingGroupWhereInput = search
      ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
        ],
        deletedAt: null,
      }
      : { deletedAt: null };

    const [tradingPairs, total] = await Promise.all([
      this.prisma.tradingGroup.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      }),
      this.prisma.tradingGroup.count({ where }),
    ]);

    const data = tradingPairs.map(pair => this.mapToDto(pair));

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get a trading pair by ID
   */
  async getTradingPairById(id: string): Promise<TradingPairDto> {
    const tradingPair = await this.prisma.tradingGroup.findUnique({
      where: { id },
      include: {
        Coins_TradingGroup_baseCoinIdToCoins: true,
        Coins_TradingGroup_quoteCoinIdToCoins: true,
      },
    });

    if (!tradingPair) {
      throw new NotFoundException(`Trading pair with ID ${id} not found`);
    }

    return this.mapToDto(tradingPair);
  }

  /**
   * Update a trading pair
   */
  async updateTradingPair(id: string, updateTradingPairDto: UpdateTradingPairDto): Promise<TradingPairDto> {
    try {
      // Check if trading pair exists
      const existingPair = await this.prisma.tradingGroup.findUnique({
        where: { id },
      });

      if (!existingPair) {
        throw new NotFoundException(`Trading pair with ID ${id} not found`);
      }

      // Check if name is being updated and if it already exists
      if (updateTradingPairDto.name && updateTradingPairDto.name !== existingPair.name) {
        const duplicatePair = await this.prisma.tradingGroup.findUnique({
          where: {
            name: updateTradingPairDto.name,
          },
        });

        if (duplicatePair) {
          throw new BadRequestException('A trading pair with this name already exists');
        }
      }

      // Check if base and quote coins exist (if being updated)
      if (updateTradingPairDto.baseCoinId) {
        const baseCoin = await this.prisma.coins.findUnique({
          where: {
            id: updateTradingPairDto.baseCoinId,
          },
        });

        if (!baseCoin) {
          throw new BadRequestException('Base coin not found');
        }
      }

      if (updateTradingPairDto.quoteCoinId) {
        const quoteCoin = await this.prisma.coins.findUnique({
          where: {
            id: updateTradingPairDto.quoteCoinId,
          },
        });

        if (!quoteCoin) {
          throw new BadRequestException('Quote coin not found');
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (updateTradingPairDto.name !== undefined) updateData.name = updateTradingPairDto.name;
      if (updateTradingPairDto.baseCoinId !== undefined) updateData.baseCoinId = updateTradingPairDto.baseCoinId;
      if (updateTradingPairDto.quoteCoinId !== undefined) updateData.quoteCoinId = updateTradingPairDto.quoteCoinId;
      if (updateTradingPairDto.pricePrecision !== undefined) updateData.pricePrecision = updateTradingPairDto.pricePrecision;
      if (updateTradingPairDto.amountPrecision !== undefined) updateData.amountPrecision = updateTradingPairDto.amountPrecision;
      if (updateTradingPairDto.minPrice !== undefined) updateData.minPrice = updateTradingPairDto.minPrice;
      if (updateTradingPairDto.maxPrice !== undefined) updateData.maxprice = updateTradingPairDto.maxPrice;
      if (updateTradingPairDto.minAmount !== undefined) updateData.minAmount = updateTradingPairDto.minAmount;
      if (updateTradingPairDto.tradingFees !== undefined) updateData.tradingFees = updateTradingPairDto.tradingFees;
      if (updateTradingPairDto.state !== undefined) updateData.state = updateTradingPairDto.state;

      // Update the trading pair
      const updatedPair = await this.prisma.tradingGroup.update({
        where: { id },
        data: updateData,
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      return this.mapToDto(updatedPair);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('A trading pair with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Delete a trading pair
   */
  async deleteTradingPair(id: string): Promise<void> {
    // Check if trading pair exists
    const existingPair = await this.prisma.tradingGroup.findUnique({
      where: { id },
    });

    if (!existingPair) {
      throw new NotFoundException(`Trading pair with ID ${id} not found`);
    }

    // Soft delete the trading pair
    await this.prisma.tradingGroup.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  /**
   * Map Prisma TradingGroup model to TradingPairDto
   */
  private mapToDto(tradingGroup: any): TradingPairDto {
    return {
      id: tradingGroup.id,
      name: tradingGroup.name,
      baseCoinId: tradingGroup.baseCoinId,
      quoteCoinId: tradingGroup.quoteCoinId,
      baseCoinName: tradingGroup.Coins_TradingGroup_baseCoinIdToCoins?.name || '',
      quoteCoinName: tradingGroup.Coins_TradingGroup_quoteCoinIdToCoins?.name || '',
      baseCoinSymbol: tradingGroup.Coins_TradingGroup_baseCoinIdToCoins?.symbol || '',
      quoteCoinSymbol: tradingGroup.Coins_TradingGroup_quoteCoinIdToCoins?.symbol || '',
      pricePrecision: tradingGroup.pricePrecision,
      amountPrecision: tradingGroup.amountPrecision,
      minPrice: tradingGroup.minPrice || 0,
      maxPrice: tradingGroup.maxprice || 0,
      minAmount: tradingGroup.minAmount || 0,
      tradingFees: tradingGroup.tradingFees || 0,
      state: tradingGroup.state,
      createdAt: tradingGroup.createdAt,
      updatedAt: tradingGroup.updatedAt,
      deletedAt: tradingGroup.deletedAt,
    };
  }

  /**
   * Enable maintenance mode for a trading pair (temporarily disable trading)
   */
  async enableMaintenanceMode(id: string): Promise<TradingPairDto> {
    try {
      // Check if trading pair exists
      const existingPair = await this.prisma.tradingGroup.findUnique({
        where: { id },
      });

      if (!existingPair) {
        throw new NotFoundException(`Trading pair with ID ${id} not found`);
      }

      // Update the trading pair state to DISABLED (maintenance mode)
      const updatedPair = await this.prisma.tradingGroup.update({
        where: { id },
        data: {
          state: 'DISABLED',
        },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      return this.mapToDto(updatedPair);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Disable maintenance mode for a trading pair (re-enable trading)
   */
  async disableMaintenanceMode(id: string): Promise<TradingPairDto> {
    try {
      // Check if trading pair exists
      const existingPair = await this.prisma.tradingGroup.findUnique({
        where: { id },
      });

      if (!existingPair) {
        throw new NotFoundException(`Trading pair with ID ${id} not found`);
      }

      // Update the trading pair state to ENABLED (normal trading)
      const updatedPair = await this.prisma.tradingGroup.update({
        where: { id },
        data: {
          state: 'ENABLED',
        },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      return this.mapToDto(updatedPair);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if a trading pair is in maintenance mode
   */
  async isMaintenanceMode(id: string): Promise<boolean> {
    try {
      const tradingPair = await this.prisma.tradingGroup.findUnique({
        where: { id },
        select: {
          state: true,
        },
      });

      if (!tradingPair) {
        throw new NotFoundException(`Trading pair with ID ${id} not found`);
      }

      return tradingPair.state === 'DISABLED';
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get 24-hour volume and fees for a specific trading pair
   */
  async getTradingPairVolume24h(id: string): Promise<any> {
    try {
      // Check if trading pair exists
      const tradingPair = await this.prisma.tradingGroup.findUnique({
        where: { id },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      if (!tradingPair) {
        throw new NotFoundException(`Trading pair with ID ${id} not found`);
      }

      // Calculate the date 24 hours ago
      const twentyFourHoursAgo = new Date();
      twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

      // Get orders for this specific trading pair from the last 24 hours
      const orders = await this.ordersPrisma.orders.findMany({
        where: {
          deleted_at: null,
          market: tradingPair.name,
          created_at: {
            gte: twentyFourHoursAgo,
          },
        },
        select: {
          id: true,
          size: true,
          price: true,
          created_at: true,
        },
      });

      // Calculate volume and fees
      let volume24h = 0;
      let volume24hUsd = 0;
      let fees24hUsd = 0;
      const tradeCount24h = orders.length;

      orders.forEach((order) => {
        const size = parseFloat(order.size?.toString() || '0');
        const price = parseFloat(order.price?.toString() || '0');
        const volume = size * price;

        volume24h += volume;
        volume24hUsd += volume;

        // Calculate fees (using the trading pair's fee percentage)
        const feePercentage = tradingPair.tradingFees || 0.1; // Default to 0.1% if not set
        fees24hUsd += volume * (feePercentage / 100);
      });

      return {
        id: tradingPair.id,
        name: tradingPair.name,
        baseCoinSymbol: tradingPair.Coins_TradingGroup_baseCoinIdToCoins?.symbol || '',
        quoteCoinSymbol: tradingPair.Coins_TradingGroup_quoteCoinIdToCoins?.symbol || '',
        volume24h: volume24h.toFixed(8),
        volume24hUsd: volume24hUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        fees24hUsd: fees24hUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        tradeCount24h,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get 24-hour volume and fees for all trading pairs
   */
  async getAllTradingPairsVolume24h(): Promise<any[]> {
    try {
      // Get all active trading pairs
      const tradingPairs = await this.prisma.tradingGroup.findMany({
        where: {
          deletedAt: null,
        },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      // Calculate the date 24 hours ago
      const twentyFourHoursAgo = new Date();
      twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

      // Get all orders from the last 24 hours
      const orders = await this.ordersPrisma.orders.findMany({
        where: {
          deleted_at: null,
          created_at: {
            gte: twentyFourHoursAgo,
          },
        },
        select: {
          id: true,
          market: true,
          size: true,
          price: true,
          created_at: true,
        },
      });

      // Group orders by trading pair
      const ordersByPair = orders.reduce((acc, order) => {
        const pairName = order.market || 'UNKNOWN';
        if (!acc[pairName]) {
          acc[pairName] = [];
        }
        acc[pairName].push(order);
        return acc;
      }, {} as Record<string, any[]>);

      // Calculate volume and fees for each trading pair
      const results = await Promise.all(
        tradingPairs.map(async (pair) => {
          const pairOrders = ordersByPair[pair.name] || [];
          let volume24h = 0;
          let volume24hUsd = 0;
          let fees24hUsd = 0;
          const tradeCount24h = pairOrders.length;

          // Initialize high/low prices
          let highPrice24h = 0;
          let lowPrice24h = 0;
          
          if (pairOrders.length > 0) {
            // Set initial values from first order
            highPrice24h = parseFloat(pairOrders[0].price?.toString() || '0');
            lowPrice24h = highPrice24h;
            
            // Calculate volume, fees, and track high/low prices
            pairOrders.forEach((order) => {
              const size = parseFloat(order.size?.toString() || '0');
              const price = parseFloat(order.price?.toString() || '0');
              const volume = size * price;

              volume24h += volume;
              volume24hUsd += volume;

              // Calculate fees (using the trading pair's fee percentage)
              const feePercentage = pair.tradingFees || 0.1; // Default to 0.1% if not set
              fees24hUsd += volume * (feePercentage / 100);
              
              // Track high/low prices
              if (price > highPrice24h) {
                highPrice24h = price;
              }
              if (price < lowPrice24h) {
                lowPrice24h = price;
              }
            });
          }

          return {
            id: pair.id,
            name: pair.name,
            baseCoinSymbol: pair.Coins_TradingGroup_baseCoinIdToCoins?.symbol || '',
            quoteCoinSymbol: pair.Coins_TradingGroup_quoteCoinIdToCoins?.symbol || '',
            volume24h: volume24h.toFixed(8),
            volume24hUsd: volume24hUsd.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }),
            fees24hUsd: fees24hUsd.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }),
            tradeCount24h,
            highPrice24h: highPrice24h.toFixed(8),
            lowPrice24h: lowPrice24h.toFixed(8),
          };
        })
      );

      return results;
    } catch (error) {
      throw error;
    }
  }
}