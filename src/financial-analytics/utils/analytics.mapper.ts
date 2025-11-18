import { Injectable } from '@nestjs/common';
import {
  WalletCreationAnalyticsDto,
  BalanceAnalyticsDto,
  ZeroBalanceUsersDto,
  HighValueUserDto,
  CurrencyPreferencesDto,
  PaginatedHighValueUsersDto,
  WalletFundsSummaryDto,
  LedgerBalanceDto,
  PaginatedLedgerBalancesDto,
} from '../dto/wallet-analytics.dto';
import {
  DepositAnalyticsDto,
  WithdrawalAnalyticsDto,
  TradingActivityDto,
} from '../dto/transaction-analytics.dto';
import {
  UserActivitySummaryDto,
  UserActivityDetailsDto,
  ActiveUserDetailsDto,
} from '../dto/user-activity-analytics.dto';
import { SolvencyDto, AssetSolvencyDto } from '../dto/solvency.dto';
import {
  WalletCreationAnalytics,
  WalletCreationTrend,
  CryptocurrencyBreakdown,
  BalanceAnalytics,
  ZeroBalanceUsers,
  ZeroBalanceUserDetail,
  PaginatedHighValueUsers,
  HighValueUser,
  UserAsset,
  CurrencyPreferences,
  DepositAnalytics,
  DepositMethodAnalytics,
  TimeSeriesData,
  WithdrawalAnalytics,
  WithdrawalPattern,
  FailureAnalysis,
  TradingActivity,
  PopularTradingPair,
  UserSegmentData,
  UserActivitySummary,
  ActivitySummary,
  ActivityDetails,
  UserActivityDetails,
  ActiveUserDetails,
  UserOrder,
  WalletFundsSummary,
  Solvency,
  AssetSolvency,
  LedgerBalance,
  PaginatedLedgerBalances,
} from '../types/financial-analytics.type';

@Injectable()
export class AnalyticsMapper {
  // Wallet Analytics Mappers
  mapWalletFundsSummaryDtoToType(dto: WalletFundsSummaryDto): WalletFundsSummary {
    return {
      totalAssetsUsd: dto.totalAssetsUsd,
      hotWalletBalanceUsd: dto.hotWalletBalanceUsd,
      coldStorageBalanceUsd: dto.coldStorageBalanceUsd,
      currentUsdValue: dto.currentUsdValue,
      totalPlatformAumUsd: dto.totalPlatformAumUsd,
    };
  }

  mapWalletCreationAnalyticsDtoToType(
    dto: WalletCreationAnalyticsDto,
  ): WalletCreationAnalytics {
    return {
      totalWallets: dto.totalWallets,
      growthRate: 0, // This field doesn't exist in the DTO, using default value
      trends: [], // This field doesn't exist in the DTO, using default value
      cryptocurrencyBreakdown: dto.byCryptocurrency.map((item) => ({
        coinSymbol: item.coinSymbol,
        walletCount: item.walletCount,
        percentage: 0, // This field doesn't exist in the DTO, using default value
      })),
    };
  }

  mapBalanceAnalyticsDtoToType(dto: BalanceAnalyticsDto): BalanceAnalytics {
    return {
      coinSymbol: dto.coinSymbol,
      totalBalance: parseFloat(dto.totalBalance),
      holderCount: dto.holdersCount,
      averageBalance: parseFloat(dto.averageBalance),
      balanceChange24h: 0, // This field doesn't exist in the DTO, using default value
    };
  }

  mapZeroBalanceUsersDtoToType(dto: ZeroBalanceUsersDto): ZeroBalanceUsers {
    return {
      totalZeroBalanceUsers: dto.totalZeroBalanceUsers,
      percentageOfTotalUsers: dto.zeroBalancePercentage,
      details: dto.byCryptocurrency.map((item) => ({
        coinSymbol: item.coinSymbol,
        userCount: item.zeroBalanceCount,
        percentage: 0, // This field doesn't exist in the DTO, using default value
      })),
    };
  }

  mapHighValueUserDtoToType(dto: HighValueUserDto): HighValueUser {
    return {
      userId: dto.userId,
      email: dto.email,
      totalPortfolioValue: parseFloat(
        dto.totalBalanceUsd.replace(/,/g, ''),
      ),
      assets: dto.holdings.map((holding) => ({
        coinSymbol: holding.coinSymbol,
        balance: parseFloat(holding.balance),
        value: parseFloat(holding.balanceUsd.replace(/,/g, '')),
        percentageOfPortfolio: 0, // This field doesn't exist in the DTO, using default value
      })),
      walletCount: dto.holdings.length,
    };
  }

  mapPaginatedHighValueUsersDtoToType(
    dto: PaginatedHighValueUsersDto,
  ): PaginatedHighValueUsers {
    return {
      users: dto.data.map((user) => this.mapHighValueUserDtoToType(user)),
      total: dto.total,
      page: dto.page,
      limit: dto.limit,
      totalPages: dto.totalPages,
    };
  }

  mapCurrencyPreferencesDtoToType(
    dto: CurrencyPreferencesDto,
  ): CurrencyPreferences {
    return {
      coinSymbol: dto.coinSymbol,
      userCount: dto.userCount,
      percentage: dto.userPercentage,
      growthRate: 0, // This field doesn't exist in the DTO, using default value
    };
  }

  // Transaction Analytics Mappers
  mapDepositAnalyticsDtoToType(dto: DepositAnalyticsDto): DepositAnalytics {
    return {
      totalVolume: parseFloat(dto.totalVolumeUsd.replace(/,/g, '')),
      totalTransactions: dto.totalDeposits,
      averageAmount: dto.averageDepositUsd,
      byMethod: dto.byPaymentMethod.map((method) => ({
        method: method.method,
        count: method.count,
        volume: parseFloat(method.volume.replace(/,/g, '')),
        percentage: method.percentage,
        successRate: 0, // This field doesn't exist in the DTO, using default value
      })),
      volumeTrend: [], // This field doesn't exist in the DTO, using default value
      successRate: dto.successRate,
      averageProcessingTime: 0, // This field doesn't exist in the DTO, using default value
    };
  }

  mapWithdrawalAnalyticsDtoToType(
    dto: WithdrawalAnalyticsDto,
  ): WithdrawalAnalytics {
    return {
      totalVolume: parseFloat(dto.totalVolumeUsd.replace(/,/g, '')),
      totalTransactions: dto.totalWithdrawals,
      averageAmount: dto.averageWithdrawalUsd,
      patterns: dto.byDestination.map((destination) => ({
        pattern: destination.destination,
        count: destination.count,
        volume: parseFloat(destination.volume.replace(/,/g, '')),
        percentage: destination.percentage,
      })),
      volumeTrend: [], // This field doesn't exist in the DTO, using default value
      successRate: dto.successRate,
      averageProcessingTime: dto.averageProcessingTimeHours,
      failureAnalysis: dto.failureAnalysis.map((failure) => ({
        reason: failure.reason,
        count: failure.count,
        percentage: failure.percentage,
      })),
    };
  }

  mapTradingActivityDtoToType(dto: TradingActivityDto): TradingActivity {
    return {
      totalBuyVolume: 0, // This field doesn't exist in the DTO, using default value
      totalSellVolume: 0, // This field doesn't exist in the DTO, using default value
      totalTrades: dto.totalTrades,
      averageTradeSize: dto.averageTradeUsd,
      popularPairs: dto.topTradingPairs.map((pair) => ({
        pair: pair.pair,
        tradeCount: pair.count,
        volume: parseFloat(pair.volume.replace(/,/g, '')),
        percentage: 0, // This field doesn't exist in the DTO, using default value
      })),
      volumeTrend: [], // This field doesn't exist in the DTO, using default value
      totalFeesGenerated: parseFloat(dto.totalFeesUsd.replace(/,/g, '')),
      byUserSegment: [], // This field doesn't exist in the DTO, using default value
    };
  }

  // User Activity Analytics Mappers
  mapUserActivitySummaryDtoToType(
    dto: UserActivitySummaryDto,
  ): UserActivitySummary {
    return {
      summary: {
        uniqueActiveUsersLast24h: dto.summary.uniqueActiveUsersLast24h,
        uniqueActiveUsersLastWeek: dto.summary.uniqueActiveUsersLastWeek,
        growthRate24h: dto.summary.growthRateLast24h,
        growthRateWeek: dto.summary.growthRateLastWeek,
        totalOrdersLast24h: dto.summary.totalOrdersLast24h,
        totalOrdersLastWeek: dto.summary.totalOrdersLastWeek,
      },
      last24Hours: {
        uniqueUsers: dto.last24Hours.uniqueActiveUsers,
        totalOrders: dto.last24Hours.totalOrders,
        totalVolume: 0, // This field doesn't exist in the DTO, using default value
        topActiveUsers: dto.last24Hours.topActiveUsers.map((user) =>
          this.mapActiveUserDetailsDtoToType(user),
        ),
      },
      lastWeek: {
        uniqueUsers: dto.lastWeek.uniqueActiveUsers,
        totalOrders: dto.lastWeek.totalOrders,
        totalVolume: 0, // This field doesn't exist in the DTO, using default value
        topActiveUsers: dto.lastWeek.topActiveUsers.map((user) =>
          this.mapActiveUserDetailsDtoToType(user),
        ),
      },
    };
  }

  mapUserActivityDetailsDtoToType(
    dto: UserActivityDetailsDto,
  ): UserActivityDetails {
    return {
      uniqueUsers: dto.uniqueActiveUsers,
      totalOrders: dto.totalOrders,
      totalVolume: 0, // This field doesn't exist in the DTO, using default value
      topActiveUsers: dto.topActiveUsers.map((user) =>
        this.mapActiveUserDetailsDtoToType(user),
      ),
      activityTrend: [], // This field doesn't exist in the DTO, using default value
    };
  }

  mapActiveUserDetailsDtoToType(dto: ActiveUserDetailsDto): ActiveUserDetails {
    return {
      userId: dto.userId,
      email: dto.email,
      orderCount: dto.totalOrders,
      totalVolume: 0, // This field doesn't exist in the DTO, using default value
      recentOrders: [], // This field doesn't exist in the DTO, using default value
    };
  }

  // Solvency Mappers
  mapSolvencyDtoToType(dto: SolvencyDto): Solvency {
    return {
      totalLiabilitiesUsd: dto.totalLiabilitiesUsd,
      totalAssetsUsd: dto.totalAssetsUsd,
      solvencyRatio: dto.solvencyRatio,
      differenceUsd: dto.differenceUsd,
      byAsset: dto.byAsset.map((asset) => this.mapAssetSolvencyDtoToType(asset)),
    };
  }

  mapAssetSolvencyDtoToType(dto: AssetSolvencyDto): AssetSolvency {
    return {
      asset: dto.asset,
      totalLiabilities: dto.totalLiabilities,
      totalAssets: dto.totalAssets,
      solvencyRatio: dto.solvencyRatio,
      difference: dto.difference,
    };
  }

  // Ledger Balances Mappers
  mapLedgerBalanceDtoToType(dto: LedgerBalanceDto): LedgerBalance {
    return {
      id: dto.id,
      operation: dto.operation,
      amount: dto.amount,
      fee: dto.fee,
      gasFee: dto.gasFee,
      commission: dto.commission,
      userBalance: dto.userBalance,
      userId: dto.userId,
      userEmail: dto.userEmail,
      userFirstName: dto.userFirstName,
      userLastName: dto.userLastName,
      coinSymbol: dto.coinSymbol,
      coinName: dto.coinName,
      createdAt: dto.createdAt,
    };
  }

  mapPaginatedLedgerBalancesDtoToType(dto: PaginatedLedgerBalancesDto): PaginatedLedgerBalances {
    return {
      data: dto.data.map((item) => this.mapLedgerBalanceDtoToType(item)),
      total: dto.total,
      page: dto.page,
      limit: dto.limit,
      totalPages: dto.totalPages,
      hasNext: dto.total > dto.page * dto.limit,
      hasPrev: dto.page > 1,
    };
  }
}