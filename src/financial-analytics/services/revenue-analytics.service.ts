import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service'; // Main database
import { OrdersPrismaService } from '../../prisma/orders-prisma.service'; // Orders database
import { RevenueAnalyticsQueryDto, RevenueAnalyticsDto } from '../dto/revenue-analytics.dto';

@Injectable()
export class RevenueAnalyticsService {
  constructor(
    private prisma: PrismaService, // Main database for user/wallet/transaction data
    private ordersPrisma: OrdersPrismaService, // Orders database for trading data
  ) { }

  /**
   * Get comprehensive revenue analytics
   */
  async getRevenueAnalytics(
    queryDto: RevenueAnalyticsQueryDto,
  ): Promise<RevenueAnalyticsDto> {
    const { startDate, endDate, tradingPair, coinSymbol, hideZeroActivity } = queryDto;
    console.log(queryDto)
    // Build date filters with proper time boundaries
    const dateFilter: any = {};
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Set to beginning of the day
      dateFilter.gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set to end of the day
      dateFilter.lte = end;
    }

    // Get trading fees from trades
    const tradesWhere: any = {
      deleted_at: null,
      ...(Object.keys(dateFilter).length > 0 && { trade_timestamp: dateFilter }),
    };

    // If a specific trading pair is requested, filter trades by that pair
    if (tradingPair) {
      // First get orders for the specific trading pair
      const orders = await this.ordersPrisma.orders.findMany({
        where: {
          deleted_at: null,
          market: tradingPair,
          ...(Object.keys(dateFilter).length > 0 && { created_at: dateFilter }),
        },
        select: {
          id: true,
        },
      });

      const orderIds = orders.map(order => order.id);
      if (orderIds.length > 0) {
        tradesWhere.OR = [
          { order_id: { in: orderIds } },
          { matched_order_id: { in: orderIds } }
        ];
      } else {
        // No orders found for this trading pair, so no trades either
        tradesWhere.id = null; // This will return no results
      }
    }

    const trades = await this.ordersPrisma.trades.findMany({
      where: tradesWhere,
      select: {
        id: true,
        price: true,
        size: true,
        makerFee: true,
        takerFee: true,
        trade_timestamp: true,
        makerId: true,
        takerId: true,
        order_id: true,
        matched_order_id: true,
      },
    });

    // Get withdrawal fees from withdrawals
    console.log(dateFilter)
    const withdrawals = await this.prisma.withdraws.findMany({
      where: {
        deletedAt: null,
        state: 'COMPLETED',
        ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
        ...(coinSymbol && { coinId: coinSymbol }),
      },
      select: {
        id: true,
        userId: true,
        coinId: true,
        fee: true,
        createdAt: true,
        amount: true,
      },
    });


    // Get deposit fees from deposits
    const deposits = await this.prisma.deposits.findMany({
      where: {
        deletedAt: null,
        state: 'COMPLETED',
        ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
        ...(coinSymbol && { coinId: coinSymbol }),
      },
      select: {
        id: true,
        userId: true,
        coinId: true,
        fee: true,
        createdAt: true,
        amount: true,
      },
    });

    // Get all trading pairs if no specific pair is requested
    let allTradingPairs: any[] = [];
    if (!tradingPair) {
      allTradingPairs = await this.prisma.tradingGroup.findMany({
        where: {
          deletedAt: null,
        },
        select: {
          id: true,
          name: true,
        },
      });
    }

    // Get all coins if no specific coin is requested
    let allCoins: any[] = [];
    if (!coinSymbol) {
      allCoins = await this.prisma.coins.findMany({
        where: {
          deletedAt: null,
        },
        select: {
          id: true,
          symbol: true,
        },
      });
    }

    // Get coin information for all transactions
    const coinIds = [
      ...new Set([
        ...trades.map(t => t.makerId || t.takerId).filter(id => id),
        ...withdrawals.map(w => w.coinId),
        ...deposits.map(d => d.coinId),
      ]),
    ].filter(id => id !== null) as string[];

    const coins = await this.prisma.coins.findMany({
      where: {
        id: { in: coinIds },
      },
      select: {
        id: true,
        symbol: true,
        priceUsd: true,
      },
    });

    const coinMap = new Map(coins.map(coin => [coin.id, coin]));

    // Calculate trading fees
    let totalTradingFeesUsd = 0;
    const tradingFeesByPair: Record<string, { fees: number; volume: number }> = {};

    // Initialize all trading pairs with zero values if no specific pair is requested and hideZeroActivity is false
    if (!tradingPair && !hideZeroActivity && allTradingPairs.length > 0) {
      allTradingPairs.forEach(pair => {
        tradingFeesByPair[pair.name] = { fees: 0, volume: 0 };
      });
    }

    const tradingFeesByCoin: Record<string, { fees: number; count: number }> = {};

    // Initialize all coins with zero values if no specific coin is requested and hideZeroActivity is false
    if (!coinSymbol && !hideZeroActivity && allCoins.length > 0) {
      allCoins.forEach(coin => {
        tradingFeesByCoin[coin.symbol] = { fees: 0, count: 0 };
      });
    }

    // Get order details to map trades to trading pairs
    const orderIds = [
      ...new Set([
        ...trades.map(t => t.order_id).filter(id => id),
        ...trades.map(t => t.matched_order_id).filter(id => id),
      ])
    ].filter(id => id !== null) as string[];

    let orderMap = new Map();
    if (orderIds.length > 0) {
      const orders = await this.ordersPrisma.orders.findMany({
        where: {
          id: { in: orderIds },
        },
        select: {
          id: true,
          market: true,
        },
      });
      orderMap = new Map(orders.map(order => [order.id, order.market]));
    }

    trades.forEach(trade => {
      // Get maker and taker fees
      const makerFee = parseFloat(trade.makerFee?.toString() || '0');
      const takerFee = parseFloat(trade.takerFee?.toString() || '0');

      // Convert fees to USD (assuming fees are in the same currency as the trade)
      const price = parseFloat(trade.price?.toString() || '0');
      const feeUsd = (makerFee + takerFee) * price;
      totalTradingFeesUsd += feeUsd;

      // Determine the trading pair for this trade
      let pair = 'UNKNOWN';
      if (tradingPair) {
        pair = tradingPair;
      } else if (trade.order_id && orderMap.has(trade.order_id)) {
        pair = orderMap.get(trade.order_id) || 'UNKNOWN';
      } else if (trade.matched_order_id && orderMap.has(trade.matched_order_id)) {
        pair = orderMap.get(trade.matched_order_id) || 'UNKNOWN';
      } else if (allTradingPairs.length > 0) {
        // If we have all trading pairs, we could try to match based on other criteria
        // For now, we'll just use the first one as a fallback
        pair = allTradingPairs[0]?.name || 'UNKNOWN';
      }

      if (!tradingFeesByPair[pair]) {
        tradingFeesByPair[pair] = { fees: 0, volume: 0 };
      }
      tradingFeesByPair[pair].fees += feeUsd;

      const size = parseFloat(trade.size?.toString() || '0');
      tradingFeesByPair[pair].volume += size * price;

      // Track by coin (placeholder)
      const coinSymbol = 'BTC'; // Placeholder - in a real implementation, we'd get this from the order details
      if (!tradingFeesByCoin[coinSymbol]) {
        tradingFeesByCoin[coinSymbol] = { fees: 0, count: 0 };
      }
      tradingFeesByCoin[coinSymbol].fees += feeUsd;
      tradingFeesByCoin[coinSymbol].count += 1;
    });

    // Calculate withdrawal fees
    let totalWithdrawalFeesUsd = 0;
    const withdrawalFeesByCoin: Record<string, { fees: number; count: number }> = {};

    withdrawals.forEach(withdrawal => {
      // Skip withdrawals without coinId
      if (!withdrawal.coinId) return;

      const fee = parseFloat(withdrawal.fee?.toString() || '0');
      const coin = coinMap.get(withdrawal.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;
      totalWithdrawalFeesUsd += feeUsd;

      const symbol = coin?.symbol || 'UNKNOWN';
      if (!withdrawalFeesByCoin[symbol]) {
        withdrawalFeesByCoin[symbol] = { fees: 0, count: 0 };
      }
      withdrawalFeesByCoin[symbol].fees += feeUsd;
      withdrawalFeesByCoin[symbol].count += 1;
    });

    // Calculate deposit fees
    let totalDepositFeesUsd = 0;

    let depositcoins: any[] = [];
    deposits.forEach(deposit => {
      // Skip deposits without coinId
      if (!deposit.coinId) return;



      const fee = parseFloat(deposit.fee?.toString() || '0');
      const coin = coinMap.get(deposit.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;
      totalDepositFeesUsd += feeUsd;
      depositcoins.push(coin);
    });

    // Calculate other revenue (placeholder for now)
    const totalOtherRevenueUsd = totalDepositFeesUsd; // For now, just deposit fees

    // Total revenue
    const totalRevenueUsd = totalTradingFeesUsd + totalWithdrawalFeesUsd + totalOtherRevenueUsd;
    const totalTransactions = trades.length + withdrawals.length + deposits.length;
    const averageRevenuePerTransactionUsd = totalTransactions > 0 ? totalRevenueUsd / totalTransactions : 0;

    // Revenue by source
    const bySource = [
      {
        source: 'TRADING_FEES',
        amount: totalTradingFeesUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        percentage: totalRevenueUsd > 0 ? (totalTradingFeesUsd / totalRevenueUsd) * 100 : 0,
      },
      {
        source: 'WITHDRAWAL_FEES',
        amount: totalWithdrawalFeesUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        percentage: totalRevenueUsd > 0 ? (totalWithdrawalFeesUsd / totalRevenueUsd) * 100 : 0,
      },
      {
        source: 'OTHER',
        amount: totalOtherRevenueUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        percentage: totalRevenueUsd > 0 ? (totalOtherRevenueUsd / totalRevenueUsd) * 100 : 0,
      },
    ];

    // Revenue by trading pair - filter out zero activity pairs if hideZeroActivity is true
    let byTradingPair = Object.entries(tradingFeesByPair).map(([pair, data]) => ({
      pair,
      fees: data.fees.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      volume: data.volume.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      feeRate: data.volume > 0 ? (data.fees / data.volume) * 100 : 0,
    }));

    // If hideZeroActivity is true, filter out pairs with zero fees and zero volume
    if (hideZeroActivity) {
      byTradingPair = byTradingPair.filter(item =>
        parseFloat(item.fees.replace(/,/g, '')) > 0 || parseFloat(item.volume.replace(/,/g, '')) > 0
      );
    }

    // Revenue by cryptocurrency - filter out zero activity coins if hideZeroActivity is true
    let byCryptocurrency = Object.entries({
      ...tradingFeesByCoin,
      ...withdrawalFeesByCoin,
    }).map(([coin, data]) => ({
      coin,
      fees: data.fees.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      count: data.count,
    }));

    // If hideZeroActivity is true, filter out coins with zero fees and zero count
    if (hideZeroActivity) {
      byCryptocurrency = byCryptocurrency.filter(item =>
        parseFloat(item.fees.replace(/,/g, '')) > 0 || item.count > 0
      );
    }

    // Generate time trends based on the selected time range
    const dailyTrends = this.generateDailyTrends(trades, withdrawals, deposits, coinMap, dateFilter);
    const weeklyTrends = this.generateWeeklyTrends(trades, withdrawals, deposits, coinMap, dateFilter);
    const monthlyTrends = this.generateMonthlyTrends(trades, withdrawals, deposits, coinMap, dateFilter);

    // User segment breakdown (simplified)
    const byUserSegment = [
      {
        segment: 'VERIFIED',
        revenue: (totalRevenueUsd * 0.85).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        count: Math.floor(totalTransactions * 0.85),
      },
      {
        segment: 'UNVERIFIED',
        revenue: (totalRevenueUsd * 0.15).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        count: Math.floor(totalTransactions * 0.15),
      },
    ];

    [...new Set(depositcoins.map(x => x.symbol))]
    return {
      assets: [...new Set(depositcoins.map(x => x.symbol))].length,
      totalRevenueUsd: totalRevenueUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      tradingFeesUsd: totalTradingFeesUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      withdrawalFeesUsd: totalWithdrawalFeesUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      otherRevenueUsd: totalOtherRevenueUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      totalTransactions,
      averageRevenuePerTransactionUsd: parseFloat(averageRevenuePerTransactionUsd.toFixed(2)),
      bySource,
      byTradingPair,
      byCryptocurrency,
      dailyTrends,
      weeklyTrends,
      monthlyTrends,
      byUserSegment,
    };
  }

  /**
   * Generate daily trends for revenue
   */
  private generateDailyTrends(
    trades: any[],
    withdrawals: any[],
    deposits: any[],
    coinMap: Map<string, any>,
    dateFilter: any,
  ): Array<{ date: string; revenue: string }> {
    // Create a map of daily revenues
    const dailyRevenues: Record<string, number> = {};

    // Process trades
    trades.forEach(trade => {
      if (trade.trade_timestamp) {
        const date = trade.trade_timestamp.toISOString().split('T')[0];
        const makerFee = parseFloat(trade.makerFee?.toString() || '0');
        const takerFee = parseFloat(trade.takerFee?.toString() || '0');
        const price = parseFloat(trade.price?.toString() || '0');
        const feeUsd = (makerFee + takerFee) * price;

        if (!dailyRevenues[date]) {
          dailyRevenues[date] = 0;
        }
        dailyRevenues[date] += feeUsd;
      }
    });

    // Process withdrawals
    withdrawals.forEach(withdrawal => {
      // Skip withdrawals without coinId
      if (!withdrawal.coinId) return;

      const date = withdrawal.createdAt.toISOString().split('T')[0];
      const fee = parseFloat(withdrawal.fee?.toString() || '0');
      const coin = coinMap.get(withdrawal.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;

      if (!dailyRevenues[date]) {
        dailyRevenues[date] = 0;
      }
      dailyRevenues[date] += feeUsd;
    });

    // Process deposits
    deposits.forEach(deposit => {
      // Skip deposits without coinId
      if (!deposit.coinId) return;

      const date = deposit.createdAt.toISOString().split('T')[0];
      const fee = parseFloat(deposit.fee?.toString() || '0');
      const coin = coinMap.get(deposit.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;

      if (!dailyRevenues[date]) {
        dailyRevenues[date] = 0;
      }
      dailyRevenues[date] += feeUsd;
    });

    // Convert to array and sort by date
    return Object.entries(dailyRevenues)
      .map(([date, revenue]) => ({
        date,
        revenue: revenue.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Generate weekly trends for revenue
   */
  private generateWeeklyTrends(
    trades: any[],
    withdrawals: any[],
    deposits: any[],
    coinMap: Map<string, any>,
    dateFilter: any,
  ): Array<{ week: string; revenue: string }> {
    // Create a map of weekly revenues
    const weeklyRevenues: Record<string, number> = {};

    // Process trades
    trades.forEach(trade => {
      if (trade.trade_timestamp) {
        const date = new Date(trade.trade_timestamp);
        const week = this.getWeekNumber(date);
        const makerFee = parseFloat(trade.makerFee?.toString() || '0');
        const takerFee = parseFloat(trade.takerFee?.toString() || '0');
        const price = parseFloat(trade.price?.toString() || '0');
        const feeUsd = (makerFee + takerFee) * price;

        if (!weeklyRevenues[week]) {
          weeklyRevenues[week] = 0;
        }
        weeklyRevenues[week] += feeUsd;
      }
    });

    // Process withdrawals
    withdrawals.forEach(withdrawal => {
      // Skip withdrawals without coinId
      if (!withdrawal.coinId) return;

      const date = new Date(withdrawal.createdAt);
      const week = this.getWeekNumber(date);
      const fee = parseFloat(withdrawal.fee?.toString() || '0');
      const coin = coinMap.get(withdrawal.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;

      if (!weeklyRevenues[week]) {
        weeklyRevenues[week] = 0;
      }
      weeklyRevenues[week] += feeUsd;
    });

    // Process deposits
    deposits.forEach(deposit => {
      // Skip deposits without coinId
      if (!deposit.coinId) return;

      const date = new Date(deposit.createdAt);
      const week = this.getWeekNumber(date);
      const fee = parseFloat(deposit.fee?.toString() || '0');
      const coin = coinMap.get(deposit.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;

      if (!weeklyRevenues[week]) {
        weeklyRevenues[week] = 0;
      }
      weeklyRevenues[week] += feeUsd;
    });

    // Convert to array
    return Object.entries(weeklyRevenues)
      .map(([week, revenue]) => ({
        week,
        revenue: revenue.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      }))
      .sort((a, b) => a.week.localeCompare(b.week));
  }

  /**
   * Generate monthly trends for revenue
   */
  private generateMonthlyTrends(
    trades: any[],
    withdrawals: any[],
    deposits: any[],
    coinMap: Map<string, any>,
    dateFilter: any,
  ): Array<{ month: string; revenue: string }> {
    // Create a map of monthly revenues
    const monthlyRevenues: Record<string, number> = {};

    // Process trades
    trades.forEach(trade => {
      if (trade.trade_timestamp) {
        const date = new Date(trade.trade_timestamp);
        const month = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        const makerFee = parseFloat(trade.makerFee?.toString() || '0');
        const takerFee = parseFloat(trade.takerFee?.toString() || '0');
        const price = parseFloat(trade.price?.toString() || '0');
        const feeUsd = (makerFee + takerFee) * price;

        if (!monthlyRevenues[month]) {
          monthlyRevenues[month] = 0;
        }
        monthlyRevenues[month] += feeUsd;
      }
    });

    // Process withdrawals
    withdrawals.forEach(withdrawal => {
      // Skip withdrawals without coinId
      if (!withdrawal.coinId) return;

      const date = new Date(withdrawal.createdAt);
      const month = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      const fee = parseFloat(withdrawal.fee?.toString() || '0');
      const coin = coinMap.get(withdrawal.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;

      if (!monthlyRevenues[month]) {
        monthlyRevenues[month] = 0;
      }
      monthlyRevenues[month] += feeUsd;
    });

    // Process deposits
    deposits.forEach(deposit => {
      // Skip deposits without coinId
      if (!deposit.coinId) return;

      const date = new Date(deposit.createdAt);
      const month = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      const fee = parseFloat(deposit.fee?.toString() || '0');
      const coin = coinMap.get(deposit.coinId);
      const priceUsd = parseFloat(coin?.priceUsd || '0');
      const feeUsd = fee * priceUsd;

      if (!monthlyRevenues[month]) {
        monthlyRevenues[month] = 0;
      }
      monthlyRevenues[month] += feeUsd;
    });

    // Convert to array
    return Object.entries(monthlyRevenues)
      .map(([month, revenue]) => ({
        month,
        revenue: revenue.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  /**
   * Get week number in format YYYY-WXX
   */
  private getWeekNumber(date: Date): string {
    const year = date.getFullYear();
    const startOfYear = new Date(year, 0, 1);
    const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
    const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);
    return `${year}-W${weekNumber.toString().padStart(2, '0')}`;
  }
}