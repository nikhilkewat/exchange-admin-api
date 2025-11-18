import { UseGuards, Injectable } from '@nestjs/common';
import { Resolver, Query, Args } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../graphql/guards/gql-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { WalletAnalyticsService } from '../services/wallet-analytics.service';
import { TransactionAnalyticsService } from '../services/transaction-analytics.service';
import {
  WalletCreationAnalytics,
  BalanceAnalytics,
  ZeroBalanceUsers,
  PaginatedHighValueUsers,
  CurrencyPreferences,
  DepositAnalytics,
  WithdrawalAnalytics,
  TradingActivity,
  WalletFundsSummary,
  Solvency,
  PaginatedLedgerBalances,
} from '../types/financial-analytics.type';
import {
  WalletAnalyticsInput,
  HighValueUsersInput,
  TransactionAnalyticsInput,
} from '../inputs/financial-analytics.input';
import { AnalyticsMapper } from '../utils/analytics.mapper';
import { SolvencyService } from '../services/solvency.service';

@Resolver()
@UseGuards(GqlAuthGuard, RolesGuard, PermissionsGuard)
export class FinancialAnalyticsResolver {
  constructor(
    private readonly walletAnalyticsService: WalletAnalyticsService,
    private readonly transactionAnalyticsService: TransactionAnalyticsService,
    private readonly solvencyService: SolvencyService,
    private readonly analyticsMapper: AnalyticsMapper,
  ) {}

  // ================ WALLET ANALYTICS QUERIES ================

  @Query(() => WalletFundsSummary, {
    description:
      'Get wallet and funds summary including total assets, hot wallet balance, cold storage balance, current USD value, and total platform AUM',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getWalletFundsSummary(): Promise<WalletFundsSummary> {
    const result = await this.walletAnalyticsService.getWalletFundsSummary();
    return this.analyticsMapper.mapWalletFundsSummaryDtoToType(result);
  }

  @Query(() => WalletCreationAnalytics, {
    description:
      'Get comprehensive wallet creation analytics including totals, trends, and cryptocurrency breakdown',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getWalletCreationAnalytics(
    @Args('input', { nullable: true }) input?: WalletAnalyticsInput,
  ): Promise<WalletCreationAnalytics> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
    };

    const result = await this.walletAnalyticsService.getWalletCreationAnalytics(queryDto);
    return this.analyticsMapper.mapWalletCreationAnalyticsDtoToType(result);
  }

  @Query(() => [BalanceAnalytics], {
    description:
      'Get total user balances analytics by cryptocurrency including holder counts and average balances',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTotalUserBalances(
    @Args('input', { nullable: true }) input?: WalletAnalyticsInput,
  ): Promise<BalanceAnalytics[]> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
    };

    const result = await this.walletAnalyticsService.getTotalUserBalances(queryDto);
    return result.map(item => this.analyticsMapper.mapBalanceAnalyticsDtoToType(item));
  }

  @Query(() => ZeroBalanceUsers, {
    description:
      'Get analytics about users with zero balances across cryptocurrencies',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getZeroBalanceUsers(
    @Args('input', { nullable: true }) input?: WalletAnalyticsInput,
  ): Promise<ZeroBalanceUsers> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
    };

    const result = await this.walletAnalyticsService.getZeroBalanceUsers(queryDto);
    return this.analyticsMapper.mapZeroBalanceUsersDtoToType(result);
  }

  @Query(() => PaginatedHighValueUsers, {
    description:
      'Get paginated list of high-value users (whales) with detailed portfolio breakdown',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getHighValueUsers(
    @Args('input', { nullable: true }) input?: HighValueUsersInput,
  ): Promise<PaginatedHighValueUsers> {
    const queryDto = {
      minBalance: input?.minBalance || 10000,
      currency: input?.currency || 'USD',
      page: input?.page || 1,
      limit: input?.limit || 50,
    };

    const result = await this.walletAnalyticsService.getHighValueUsers(queryDto);
    return this.analyticsMapper.mapPaginatedHighValueUsersDtoToType(result);
  }

  @Query(() => [CurrencyPreferences], {
    description: 'Get cryptocurrency popularity and user preferences analytics',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getCurrencyPreferences(): Promise<CurrencyPreferences[]> {
    const result = await this.walletAnalyticsService.getCurrencyPreferences();
    return result.map(item => this.analyticsMapper.mapCurrencyPreferencesDtoToType(item));
  }

  // ================ TRANSACTION ANALYTICS QUERIES ================

  @Query(() => DepositAnalytics, {
    description:
      'Get comprehensive deposit analytics including volume, frequency, payment methods, and success rates',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getDepositAnalytics(
    @Args('input', { nullable: true }) input?: TransactionAnalyticsInput,
  ): Promise<DepositAnalytics> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
      status: input?.status,
      userSegment: input?.userSegment,
    };

    const result = await this.transactionAnalyticsService.getDepositAnalytics(queryDto);
    return this.analyticsMapper.mapDepositAnalyticsDtoToType(result);
  }

  @Query(() => WithdrawalAnalytics, {
    description:
      'Get comprehensive withdrawal analytics including patterns, processing times, and failure analysis',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getWithdrawalAnalytics(
    @Args('input', { nullable: true }) input?: TransactionAnalyticsInput,
  ): Promise<WithdrawalAnalytics> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
      status: input?.status,
      userSegment: input?.userSegment,
    };

    const result = await this.transactionAnalyticsService.getWithdrawalAnalytics(queryDto);
    return this.analyticsMapper.mapWithdrawalAnalyticsDtoToType(result);
  }

  @Query(() => TradingActivity, {
    description:
      'Get comprehensive trading activity analytics including buy/sell volumes, trading pairs, and fees generated',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTradingActivity(
    @Args('input', { nullable: true }) input?: TransactionAnalyticsInput,
  ): Promise<TradingActivity> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
      status: input?.status,
      userSegment: input?.userSegment,
    };

    const result = await this.transactionAnalyticsService.getTradingActivity(queryDto);
    return this.analyticsMapper.mapTradingActivityDtoToType(result);
  }

  // ================ LEDGER BALANCES QUERIES ================

  @Query(() => PaginatedLedgerBalances, {
    description:
      'Get paginated list of ledger balance entries including user information and coin details',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getLedgerBalances(
    @Args('input', { nullable: true }) input?: WalletAnalyticsInput,
  ): Promise<PaginatedLedgerBalances> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      coinSymbol: input?.coinSymbol,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
    };

    const result = await this.walletAnalyticsService.getLedgerBalances(queryDto);
    return this.analyticsMapper.mapPaginatedLedgerBalancesDtoToType(result);
  }

  // ================ SOLVENCY QUERIES ================

  @Query(() => Solvency, {
    description:
      'Get comprehensive solvency information including total liabilities (user deposits), total assets (exchange balances from Fireblocks), and solvency ratios for each asset',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getSolvency(): Promise<Solvency> {
    const result = await this.solvencyService.getSolvency();
    return this.analyticsMapper.mapSolvencyDtoToType(result);
  }
}