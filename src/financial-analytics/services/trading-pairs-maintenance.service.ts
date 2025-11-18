import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TradingPairsMaintenanceService {
  constructor(private prisma: PrismaService) {}

  /**
   * Check if a trading pair is in maintenance mode
   * This method is intended to be used by the trading engine to prevent trades
   * on pairs that are temporarily disabled
   */
  async isTradingPairInMaintenance(tradingPairId: string): Promise<boolean> {
    try {
      const tradingPair = await this.prisma.tradingGroup.findUnique({
        where: { id: tradingPairId },
        select: {
          state: true,
        },
      });

      if (!tradingPair) {
        throw new NotFoundException(`Trading pair with ID ${tradingPairId} not found`);
      }

      // Return true if the pair is in maintenance mode (DISABLED state)
      return tradingPair.state === 'DISABLED';
    } catch (error) {
      // Re-throw the error for the calling service to handle appropriately
      throw error;
    }
  }

  /**
   * Get all trading pairs that are currently in maintenance mode
   */
  async getAllPairsInMaintenance(): Promise<string[]> {
    try {
      const disabledPairs = await this.prisma.tradingGroup.findMany({
        where: {
          state: 'DISABLED',
        },
        select: {
          id: true,
        },
      });

      return disabledPairs.map(pair => pair.id);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get detailed information about trading pairs in maintenance mode
   */
  async getMaintenanceDetails(): Promise<any[]> {
    try {
      const disabledPairs = await this.prisma.tradingGroup.findMany({
        where: {
          state: 'DISABLED',
        },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });

      return disabledPairs.map(pair => ({
        id: pair.id,
        name: pair.name,
        baseCoinSymbol: pair.Coins_TradingGroup_baseCoinIdToCoins?.symbol || '',
        quoteCoinSymbol: pair.Coins_TradingGroup_quoteCoinIdToCoins?.symbol || '',
        disabledAt: pair.updatedAt, // Assuming the last update was when it was disabled
      }));
    } catch (error) {
      throw error;
    }
  }
}