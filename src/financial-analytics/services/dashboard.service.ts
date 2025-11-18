import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';
import { Process } from '@prisma/client';
import { AdminDashboardDto, AnalyticsDataDto, TimeGranularity } from '../dto/dashboard.dto';

@Injectable()
export class DashboardService {
  constructor(
    private prisma: PrismaService,
    private ordersPrisma: OrdersPrismaService,
  ) {}

  /**
   * Get all admin dashboard metrics
   */
  async getAdminDashboardMetrics(): Promise<AdminDashboardDto> {
    const results = await Promise.allSettled([
      this.getPendingKycCount(),
      this.getTotalUsers(),
      this.getOrdersCountLast24h(),
      this.getOrdersCountByTypeLast24h(),
      this.getOrdersCountByStatusLast24h(), // Add this new method
      this.getDepositsVolumeLast24h(),
      this.getWithdrawalsVolumeLast24h(),
      this.getFeeRevenueLast24h(),
      this.getUserGrowthLast24h(),
      this.getTradingVolumeLast24h(),
      this.getTradingVolumeLast24hInBtc(), // Add BTC volume
      this.getTradingVolumeLast24hInEth(), // Add ETH volume
      this.getTradingVolumeLast24hInSol(), // Add SOL volume
      this.getTradingVolumeByCurrencyLast24h(),
      this.getDepositWithdrawalTrends(), // Add this new method
    ]);

    // Extract values from settled promises, using default values for rejected ones
    const totalPendingKyc = results[0].status === 'fulfilled' ? results[0].value : 0;
    const totalUsers = results[1].status === 'fulfilled' ? results[1].value : 0;
    const ordersLast24h = results[2].status === 'fulfilled' ? results[2].value : 0;
    const ordersLast24hByType = results[3].status === 'fulfilled' ? results[3].value : { buy: 0, sell: 0 };
    const ordersLast24hByStatus = results[4].status === 'fulfilled' ? results[4].value : { pending: 0, filled: 0, other: 0 }; // Add this
    const depositsLast24hUsd = results[5].status === 'fulfilled' ? results[5].value : '0.00';
    const withdrawalsLast24hUsd = results[6].status === 'fulfilled' ? results[6].value : '0.00';
    const feeRevenueLast24hUsd = results[7].status === 'fulfilled' ? results[7].value : '0.00';
    const userGrowthLast24h = results[8].status === 'fulfilled' ? results[8].value : 0;
    const tradingVolumeLast24hUsd = results[9].status === 'fulfilled' ? results[9].value : '0.00';
    const tradingVolumeLast24hBtc = results[10].status === 'fulfilled' ? results[10].value : '0.00'; // Add BTC volume
    const tradingVolumeLast24hEth = results[11].status === 'fulfilled' ? results[11].value : '0.00'; // Add ETH volume
    const tradingVolumeLast24hSol = results[12].status === 'fulfilled' ? results[12].value : '0.00'; // Add SOL volume
    const tradingVolumeByCurrency = results[13].status === 'fulfilled' ? results[13].value : [];
    const depositWithdrawalTrends = results[14].status === 'fulfilled' ? results[14].value : [];

    const depositWithdrawalComparison = {
      deposits: depositsLast24hUsd,
      withdrawals: withdrawalsLast24hUsd,
      netFlow: this.calculateNetFlow(depositsLast24hUsd, withdrawalsLast24hUsd),
    };

    return {
      totalPendingKyc,
      totalUsers,
      ordersLast24h,
      ordersLast24hByType,
      ordersLast24hByStatus, // Add this
      depositsLast24hUsd,
      withdrawalsLast24hUsd,
      feeRevenueLast24hUsd,
      userGrowthLast24h,
      tradingVolumeLast24hUsd,
      tradingVolumeLast24hBtc, // Add BTC volume
      tradingVolumeLast24hEth, // Add ETH volume
      tradingVolumeLast24hSol, // Add SOL volume
      tradingVolumeByCurrency,
      depositWithdrawalComparison,
      depositWithdrawalTrends,
    };
  }

  /**
   * Get analytics data based on time granularity
   */
  async getAnalyticsData(granularity: TimeGranularity): Promise<AnalyticsDataDto> {
    // Get date range based on granularity
    const { startDate, endDate, dateFormat } = this.getDateRange(granularity);

    // Fetch all required data in parallel
    const [userGrowth, tradingVolume, depositWithdrawal] = await Promise.all([
      this.getUserGrowthData(startDate, endDate, dateFormat, granularity),
      this.getTradingVolumeData(startDate, endDate, dateFormat, granularity),
      this.getDepositWithdrawalData(startDate, endDate, dateFormat, granularity),
    ]);

    return {
      userGrowth,
      tradingVolume,
      depositWithdrawal,
    };
  }

  /**
   * Get date range based on granularity
   */
  private getDateRange(granularity: TimeGranularity): { startDate: Date; endDate: Date; dateFormat: string } {
    const endDate = new Date();
    let startDate: Date;
    let dateFormat: string;

    switch (granularity) {
      case TimeGranularity.DAILY:
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 29); // Last 30 days including today
        dateFormat = 'yyyy-MM-dd';
        break;
      case TimeGranularity.MONTHLY:
        startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 11); // Last 12 months including current
        dateFormat = 'yyyy-MM';
        break;
      case TimeGranularity.YEARLY:
        startDate = new Date();
        startDate.setFullYear(startDate.getFullYear() - 4); // Last 5 years including current
        dateFormat = 'yyyy';
        break;
      default:
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 29); // Last 30 days including today
        dateFormat = 'yyyy-MM-dd';
    }

    return { startDate, endDate, dateFormat };
  }

  /**
   * Get user growth data
   */
  private async getUserGrowthData(
    startDate: Date,
    endDate: Date,
    dateFormat: string,
    granularity: TimeGranularity
  ): Promise<Array<{ date: string; count: number }>> {
    const userData: Array<{ date: string; count: number }> = [];

    // Generate date intervals based on granularity
    const intervals = this.generateDateIntervals(startDate, endDate, granularity);

    // For each interval, get user count
    for (const interval of intervals) {
      const count = await this.prisma.users.count({
        where: {
          createdAt: {
            gte: interval.start,
            lte: interval.end,
          },
          deletedAt: null,
        },
      });

      userData.push({
        date: this.formatDate(interval.start, dateFormat),
        count,
      });
    }

    return userData;
  }

  /**
   * Get trading volume data
   */
  private async getTradingVolumeData(
    startDate: Date,
    endDate: Date,
    dateFormat: string,
    granularity: TimeGranularity
  ): Promise<Array<{ date: string; volume: string }>> {
    const volumeData: Array<{ date: string; volume: string }> = [];

    // Generate date intervals based on granularity
    const intervals = this.generateDateIntervals(startDate, endDate, granularity);

    // For each interval, get trading volume with actual prices
    for (const interval of intervals) {
      // Get all filled trades in this interval
      const trades = await this.ordersPrisma.trades.findMany({
        where: {
          trade_timestamp: {
            gte: interval.start,
            lte: interval.end,
          },
          deleted_at: null,
        },
        select: {
          price: true,
          size: true,
        },
      });

      // Calculate total USD volume
      let totalVolumeUsd = 0;
      for (const trade of trades) {
        const price = trade.price ? parseFloat(trade.price.toString()) : 0;
        const size = trade.size ? parseFloat(trade.size.toString()) : 0;
        totalVolumeUsd += price * size;
      }

      const formattedVolume = totalVolumeUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      volumeData.push({
        date: this.formatDate(interval.start, dateFormat),
        volume: formattedVolume,
      });
    }

    return volumeData;
  }

  /**
   * Get deposit vs withdrawal data
   */
  private async getDepositWithdrawalData(
    startDate: Date,
    endDate: Date,
    dateFormat: string,
    granularity: TimeGranularity
  ): Promise<Array<{ date: string; deposits: string; withdrawals: string }>> {
    const depositWithdrawalData: Array<{ date: string; deposits: string; withdrawals: string }> = [];

    // Generate date intervals based on granularity
    const intervals = this.generateDateIntervals(startDate, endDate, granularity);

    // For each interval, get deposit and withdrawal volumes with USD conversion
    for (const interval of intervals) {
      // Get deposits for this interval with coin information
      const deposits = await this.prisma.deposits.findMany({
        where: {
          createdAt: {
            gte: interval.start,
            lte: interval.end,
          },
          state: 'COMPLETED',
          deletedAt: null,
        },
        include: {
          Coins: {
            select: {
              priceUsd: true,
            },
          },
        },
      });

      // Get withdrawals for this interval with coin information
      const withdrawals = await this.prisma.withdraws.findMany({
        where: {
          createdAt: {
            gte: interval.start,
            lte: interval.end,
          },
          state: 'COMPLETED',
          deletedAt: null,
        },
        include: {
          Coins: {
            select: {
              priceUsd: true,
            },
          },
        },
      });

      // Calculate total USD value for deposits
      let totalDepositUsd = 0;
      for (const deposit of deposits) {
        const amount = deposit.amount;
        const priceUsd = deposit.Coins?.priceUsd ? parseFloat(deposit.Coins.priceUsd) : 0;
        totalDepositUsd += amount * priceUsd;
      }

      // Calculate total USD value for withdrawals
      let totalWithdrawalUsd = 0;
      for (const withdrawal of withdrawals) {
        const amount = withdrawal.amount;
        const priceUsd = withdrawal.Coins?.priceUsd ? parseFloat(withdrawal.Coins.priceUsd) : 0;
        totalWithdrawalUsd += amount * priceUsd;
      }

      const formattedDeposits = totalDepositUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      const formattedWithdrawals = totalWithdrawalUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      depositWithdrawalData.push({
        date: this.formatDate(interval.start, dateFormat),
        deposits: formattedDeposits,
        withdrawals: formattedWithdrawals,
      });
    }

    return depositWithdrawalData;
  }

  /**
   * Generate date intervals based on granularity
   */
  private generateDateIntervals(startDate: Date, endDate: Date, granularity: TimeGranularity): Array<{ start: Date; end: Date }> {
    const intervals: Array<{ start: Date; end: Date }> = [];
    
    switch (granularity) {
      case TimeGranularity.DAILY:
        // For daily, generate intervals for each day from startDate to today
        const currentDaily = new Date(startDate);
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Set to end of today
        
        while (currentDaily <= today) {
          const intervalStart = new Date(currentDaily);
          intervalStart.setHours(0, 0, 0, 0); // Set to start of the day
          const intervalEnd = new Date(intervalStart);
          intervalEnd.setHours(23, 59, 59, 999); // Set to end of the day
          
          intervals.push({ start: intervalStart, end: intervalEnd });
          currentDaily.setDate(currentDaily.getDate() + 1);
        }
        break;
        
      case TimeGranularity.MONTHLY:
        // For monthly, generate intervals for each month
        const currentMonthly = new Date(startDate);
        const endMonthly = new Date(endDate);
        
        while (currentMonthly <= endMonthly) {
          const intervalStart = new Date(currentMonthly);
          intervalStart.setDate(1); // Set to first day of the month
          intervalStart.setHours(0, 0, 0, 0);
          
          const intervalEnd = new Date(intervalStart);
          intervalEnd.setMonth(intervalEnd.getMonth() + 1);
          intervalEnd.setDate(0); // Set to last day of the month
          intervalEnd.setHours(23, 59, 59, 999);
          
          intervals.push({ start: intervalStart, end: intervalEnd });
          currentMonthly.setMonth(currentMonthly.getMonth() + 1);
        }
        break;
        
      case TimeGranularity.YEARLY:
        // For yearly, generate intervals for each year
        const currentYearly = new Date(startDate);
        const endYearly = new Date(endDate);
        
        while (currentYearly <= endYearly) {
          const intervalStart = new Date(currentYearly);
          intervalStart.setMonth(0, 1); // Set to January 1st
          intervalStart.setHours(0, 0, 0, 0);
          
          const intervalEnd = new Date(intervalStart);
          intervalEnd.setFullYear(intervalEnd.getFullYear() + 1);
          intervalEnd.setDate(0); // Set to last day of December
          intervalEnd.setHours(23, 59, 59, 999);
          
          intervals.push({ start: intervalStart, end: intervalEnd });
          currentYearly.setFullYear(currentYearly.getFullYear() + 1);
        }
        break;
        
      default:
        // Default to daily
        const currentDefault = new Date(startDate);
        const todayDefault = new Date();
        todayDefault.setHours(23, 59, 59, 999);
        
        while (currentDefault <= todayDefault) {
          const intervalStart = new Date(currentDefault);
          intervalStart.setHours(0, 0, 0, 0);
          const intervalEnd = new Date(intervalStart);
          intervalEnd.setHours(23, 59, 59, 999);
          
          intervals.push({ start: intervalStart, end: intervalEnd });
          currentDefault.setDate(currentDefault.getDate() + 1);
        }
    }

    return intervals;
  }

  /**
   * Format date according to specified format
   */
  private formatDate(date: Date, format: string): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    switch (format) {
      case 'yyyy-MM':
        return `${year}-${month}`;
      case 'yyyy':
        return `${year}`;
      case 'yyyy-MM-dd':
      default:
        return `${year}-${month}-${day}`;
    }
  }

  /**
   * Get deposit vs withdrawal trends for the last 7 days
   */
  private async getDepositWithdrawalTrends(): Promise<Array<{ date: string; deposits: string; withdrawals: string }>> {
    const trends: Array<{ date: string; deposits: string; withdrawals: string }> = [];
    const today = new Date();
    
    // Generate data for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      // Get start and end of the day
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      // Get deposits for this day with coin information
      const deposits = await this.prisma.deposits.findMany({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
          state: 'COMPLETED',
          deletedAt: null,
        },
        include: {
          Coins: {
            select: {
              priceUsd: true,
            },
          },
        },
      });
      
      // Get withdrawals for this day with coin information
      const withdrawals = await this.prisma.withdraws.findMany({
        where: {
          createdAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
          state: 'COMPLETED',
          deletedAt: null,
        },
        include: {
          Coins: {
            select: {
              priceUsd: true,
            },
          },
        },
      });
      
      // Calculate total USD value for deposits
      let totalDepositUsd = 0;
      for (const deposit of deposits) {
        const amount = deposit.amount;
        const priceUsd = deposit.Coins?.priceUsd ? parseFloat(deposit.Coins.priceUsd) : 0;
        totalDepositUsd += amount * priceUsd;
      }
      
      // Calculate total USD value for withdrawals
      let totalWithdrawalUsd = 0;
      for (const withdrawal of withdrawals) {
        const amount = withdrawal.amount;
        const priceUsd = withdrawal.Coins?.priceUsd ? parseFloat(withdrawal.Coins.priceUsd) : 0;
        totalWithdrawalUsd += amount * priceUsd;
      }
      
      trends.push({
        date: dateString,
        deposits: totalDepositUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        withdrawals: totalWithdrawalUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      });
    }
    
    return trends;
  }

  /**
   * Get count of users with pending KYC
   */
  private async getPendingKycCount(): Promise<number> {
    return await this.prisma.users.count({
      where: {
        isVerified: Process.PENDING,
        isDelete: false
      },
    });
  }

  /**
   * Get total registered users
   */
  private async getTotalUsers(): Promise<number> {
    return await this.prisma.users.count({
      where: {
        deletedAt: null,
      },
    });
  }

  /**
   * Get count of orders in last 24 hours
   */
  private async getOrdersCountLast24h(): Promise<number> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    return await this.ordersPrisma.orders.count({
      where: {
        created_at: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null, // Add this filter to be consistent with other order count methods
      },
    });
  }

  /**
   * Get buy/sell order count bifurcation in last 24 hours
   */
  private async getOrdersCountByTypeLast24h(): Promise<{ buy: number; sell: number }> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all orders in the last 24 hours grouped by order type
    const orders = await this.ordersPrisma.orders.findMany({
      where: {
        created_at: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      select: {
        order_type: true,
        bid: true, // Include bid field to determine buy/sell direction
      },
    });

    // Count buy and sell orders
    let buyCount = 0;
    let sellCount = 0;

    orders.forEach(order => {
      // Use the bid field to determine buy/sell direction
      // bid = true means buy order, bid = false means sell order
      if (order.bid === true) {
        buyCount++;
      } else if (order.bid === false) {
        sellCount++;
      }
    });

    return {
      buy: buyCount,
      sell: sellCount,
    };
  }

  /**
   * Get pending vs filled order count in last 24 hours
   */
  private async getOrdersCountByStatusLast24h(): Promise<{ pending: number; filled: number; other: number }> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all orders in the last 24 hours grouped by status
    const orders = await this.ordersPrisma.orders.findMany({
      where: {
        created_at: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      select: {
        status: true,
      },
    });

    // Count orders by status
    let pendingCount = 0;
    let filledCount = 0;
    let otherCount = 0;

    orders.forEach(order => {
      if (order.status === 'PENDING') {
        pendingCount++;
      } else if (order.status === 'FILLED') {
        filledCount++;
      } else {
        otherCount++;
      }
    });

    return {
      pending: pendingCount,
      filled: filledCount,
      other: otherCount,
    };
  }

  /**
   * Get deposit volume in last 24 hours (in USD)
   */
  private async getDepositsVolumeLast24h(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all completed deposits in the last 24 hours with coin information
    const deposits = await this.prisma.deposits.findMany({
      where: {
        createdAt: {
          gte: twentyFourHoursAgo,
        },
        state: 'COMPLETED', // Only count completed deposits
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            priceUsd: true,
          },
        },
      },
    });

    // Calculate total USD value
    let totalUsdValue = 0;
    for (const deposit of deposits) {
      const amount = deposit.amount;
      const priceUsd = deposit.Coins?.priceUsd ? parseFloat(deposit.Coins.priceUsd) : 0;
      totalUsdValue += amount * priceUsd;
    }

    return totalUsdValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Get withdrawal volume in last 24 hours (in USD)
   */
  private async getWithdrawalsVolumeLast24h(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all completed withdrawals in the last 24 hours with coin information
    const withdrawals = await this.prisma.withdraws.findMany({
      where: {
        createdAt: {
          gte: twentyFourHoursAgo,
        },
        state: 'COMPLETED', // Only count completed withdrawals
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            priceUsd: true,
          },
        },
      },
    });

    // Calculate total USD value
    let totalUsdValue = 0;
    for (const withdrawal of withdrawals) {
      const amount = withdrawal.amount;
      const priceUsd = withdrawal.Coins?.priceUsd ? parseFloat(withdrawal.Coins.priceUsd) : 0;
      totalUsdValue += amount * priceUsd;
    }

    return totalUsdValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Get fee revenue in last 24 hours (in USD)
   */
  private async getFeeRevenueLast24h(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all completed deposits and withdrawals in the last 24 hours with coin information
    const [deposits, withdrawals] = await Promise.all([
      this.prisma.deposits.findMany({
        where: {
          createdAt: {
            gte: twentyFourHoursAgo,
          },
          state: 'COMPLETED',
          deletedAt: null,
        },
        include: {
          Coins: {
            select: {
              priceUsd: true,
            },
          },
        },
      }),
      this.prisma.withdraws.findMany({
        where: {
          createdAt: {
            gte: twentyFourHoursAgo,
          },
          state: 'COMPLETED',
          deletedAt: null,
        },
        include: {
          Coins: {
            select: {
              priceUsd: true,
            },
          },
        },
      }),
    ]);

    // Calculate total fee revenue in USD
    let totalFeeRevenue = 0;

    // Process deposit fees
    for (const deposit of deposits) {
      const fee = deposit.fee || 0;
      const priceUsd = deposit.Coins?.priceUsd ? parseFloat(deposit.Coins.priceUsd) : 0;
      totalFeeRevenue += fee * priceUsd;
    }

    // Process withdrawal fees
    for (const withdrawal of withdrawals) {
      const fee = withdrawal.fee || 0;
      const priceUsd = withdrawal.Coins?.priceUsd ? parseFloat(withdrawal.Coins.priceUsd) : 0;
      totalFeeRevenue += fee * priceUsd;
    }

    return totalFeeRevenue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Get new user registrations in last 24 hours
   */
  private async getUserGrowthLast24h(): Promise<number> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    return await this.prisma.users.count({
      where: {
        createdAt: {
          gte: twentyFourHoursAgo,
        },
        deletedAt: null,
      },
    });
  }

  /**
   * Get trading volume in last 24 hours (in USD)
   */
  private async getTradingVolumeLast24h(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all filled trades in the last 24 hours
    const trades = await this.ordersPrisma.trades.findMany({
      where: {
        trade_timestamp: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      select: {
        price: true,
        size: true,
      },
    });

    // Calculate total USD volume
    let totalVolumeUsd = 0;
    for (const trade of trades) {
      const price = trade.price ? parseFloat(trade.price.toString()) : 0;
      const size = trade.size ? parseFloat(trade.size.toString()) : 0;
      totalVolumeUsd += price * size;
    }

    // Format with USD suffix
    return totalVolumeUsd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' USD';
  }

  /**
   * Get trading volume in last 24 hours (in BTC)
   */
  private async getTradingVolumeLast24hInBtc(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all filled trades in the last 24 hours
    const trades = await this.ordersPrisma.trades.findMany({
      where: {
        trade_timestamp: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      select: {
        price: true,
        size: true,
      },
    });

    // Calculate total BTC volume (assuming price is in USD, we need to convert to BTC)
    // For simplicity, we'll use a fixed conversion rate (in a real implementation, you'd fetch this from an API)
    const usdToBtcRate = 0.000025; // Example rate: 1 USD = 0.000025 BTC
    let totalVolumeUsd = 0;
    for (const trade of trades) {
      const price = trade.price ? parseFloat(trade.price.toString()) : 0;
      const size = trade.size ? parseFloat(trade.size.toString()) : 0;
      totalVolumeUsd += price * size;
    }
    
    const totalVolumeBtc = totalVolumeUsd * usdToBtcRate;

    // Format with BTC suffix
    return totalVolumeBtc.toLocaleString('en-US', {
      minimumFractionDigits: 6,
      maximumFractionDigits: 6,
    }) + ' BTC';
  }

  /**
   * Get trading volume in last 24 hours (in ETH)
   */
  private async getTradingVolumeLast24hInEth(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all filled trades in the last 24 hours
    const trades = await this.ordersPrisma.trades.findMany({
      where: {
        trade_timestamp: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      select: {
        price: true,
        size: true,
      },
    });

    // Calculate total ETH volume (assuming price is in USD, we need to convert to ETH)
    // For simplicity, we'll use a fixed conversion rate (in a real implementation, you'd fetch this from an API)
    const usdToEthRate = 0.0005; // Example rate: 1 USD = 0.0005 ETH
    let totalVolumeUsd = 0;
    for (const trade of trades) {
      const price = trade.price ? parseFloat(trade.price.toString()) : 0;
      const size = trade.size ? parseFloat(trade.size.toString()) : 0;
      totalVolumeUsd += price * size;
    }
    
    const totalVolumeEth = totalVolumeUsd * usdToEthRate;

    // Format with ETH suffix
    return totalVolumeEth.toLocaleString('en-US', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    }) + ' ETH';
  }

  /**
   * Get trading volume in last 24 hours (in SOL)
   */
  private async getTradingVolumeLast24hInSol(): Promise<string> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all filled trades in the last 24 hours
    const trades = await this.ordersPrisma.trades.findMany({
      where: {
        trade_timestamp: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      select: {
        price: true,
        size: true,
      },
    });

    // Calculate total SOL volume (assuming price is in USD, we need to convert to SOL)
    // For simplicity, we'll use a fixed conversion rate (in a real implementation, you'd fetch this from an API)
    const usdToSolRate = 0.01; // Example rate: 1 USD = 0.01 SOL
    let totalVolumeUsd = 0;
    for (const trade of trades) {
      const price = trade.price ? parseFloat(trade.price.toString()) : 0;
      const size = trade.size ? parseFloat(trade.size.toString()) : 0;
      totalVolumeUsd += price * size;
    }
    
    const totalVolumeSol = totalVolumeUsd * usdToSolRate;

    // Format with SOL suffix
    return totalVolumeSol.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' SOL';
  }

  /**
   * Get trading volume by currency in last 24 hours
   */
  private async getTradingVolumeByCurrencyLast24h(): Promise<Array<{ currency: string; volume: string }>> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all filled trades in the last 24 hours with related order information
    const trades = await this.ordersPrisma.trades.findMany({
      where: {
        trade_timestamp: {
          gte: twentyFourHoursAgo,
        },
        deleted_at: null,
      },
      include: {
        orders_trades_order_idToorders: {
          select: {
            market: true,
          },
        },
      },
    });

    // Group trades by currency (base currency from market pair)
    const volumeByCurrency: Record<string, number> = {};

    trades.forEach(trade => {
      const order = trade.orders_trades_order_idToorders;
      if (order?.market) {
        // Extract base currency from market pair (e.g., "BTC-USDT" -> "BTC")
        const baseCurrency = order.market.split('-')[0] || order.market;
        
        const price = trade.price ? parseFloat(trade.price.toString()) : 0;
        const size = trade.size ? parseFloat(trade.size.toString()) : 0;
        const volume = price * size;

        if (volumeByCurrency[baseCurrency]) {
          volumeByCurrency[baseCurrency] += volume;
        } else {
          volumeByCurrency[baseCurrency] = volume;
        }
      }
    });

    // Convert to array format and format volumes
    return Object.entries(volumeByCurrency).map(([currency, volume]) => ({
      currency,
      volume: volume.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    }));
  }

  /**
   * Calculate net flow (deposits - withdrawals)
   */
  private calculateNetFlow(deposits: string, withdrawals: string): string {
    // Convert formatted strings to numbers
    const depositValue = parseFloat(deposits.replace(/,/g, ''));
    const withdrawalValue = parseFloat(withdrawals.replace(/,/g, ''));
    const netFlow = depositValue - withdrawalValue;
    
    return netFlow.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
}