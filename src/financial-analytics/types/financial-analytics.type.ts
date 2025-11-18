import { Field, ObjectType, InputType, Int, Float, ID } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';

// ================ WALLET ANALYTICS TYPES ================

@ObjectType()
export class WalletCreationAnalytics {
  @Field(() => Int)
  totalWallets: number;

  @Field(() => Float)
  growthRate: number;

  @Field(() => [WalletCreationTrend])
  trends: WalletCreationTrend[];

  @Field(() => [CryptocurrencyBreakdown])
  cryptocurrencyBreakdown: CryptocurrencyBreakdown[];
}

@ObjectType()
export class WalletCreationTrend {
  @Field()
  date: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  percentageChange: number;
}

@ObjectType()
export class CryptocurrencyBreakdown {
  @Field()
  coinSymbol: string;

  @Field(() => Int)
  walletCount: number;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class BalanceAnalytics {
  @Field()
  coinSymbol: string;

  @Field(() => Float)
  totalBalance: number;

  @Field(() => Int)
  holderCount: number;

  @Field(() => Float)
  averageBalance: number;

  @Field(() => Float)
  balanceChange24h: number;
}

@ObjectType()
export class ZeroBalanceUsers {
  @Field(() => Int)
  totalZeroBalanceUsers: number;

  @Field(() => Float)
  percentageOfTotalUsers: number;

  @Field(() => [ZeroBalanceUserDetail])
  details: ZeroBalanceUserDetail[];
}

@ObjectType()
export class ZeroBalanceUserDetail {
  @Field()
  coinSymbol: string;

  @Field(() => Int)
  userCount: number;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class PaginatedHighValueUsers {
  @Field(() => [HighValueUser])
  users: HighValueUser[];

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  page: number;

  @Field(() => Int)
  limit: number;

  @Field(() => Int)
  totalPages: number;
}

@ObjectType()
export class HighValueUser {
  @Field(() => ID)
  userId: string;

  @Field()
  email: string;

  @Field(() => Float)
  totalPortfolioValue: number;

  @Field(() => [UserAsset])
  assets: UserAsset[];

  @Field(() => Int)
  walletCount: number;
}

@ObjectType()
export class UserAsset {
  @Field()
  coinSymbol: string;

  @Field(() => Float)
  balance: number;

  @Field(() => Float)
  value: number;

  @Field(() => Float)
  percentageOfPortfolio: number;
}

@ObjectType()
export class CurrencyPreferences {
  @Field()
  coinSymbol: string;

  @Field(() => Int)
  userCount: number;

  @Field(() => Float)
  percentage: number;

  @Field(() => Float)
  growthRate: number;
}

// ================ TRANSACTION ANALYTICS TYPES ================

@ObjectType()
export class DepositAnalytics {
  @Field(() => Float)
  totalVolume: number;

  @Field(() => Int)
  totalTransactions: number;

  @Field(() => Float)
  averageAmount: number;

  @Field(() => [DepositMethodAnalytics])
  byMethod: DepositMethodAnalytics[];

  @Field(() => [TimeSeriesData])
  volumeTrend: TimeSeriesData[];

  @Field(() => Float)
  successRate: number;

  @Field(() => Float)
  averageProcessingTime: number;
}

@ObjectType()
export class DepositMethodAnalytics {
  @Field()
  method: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  volume: number;

  @Field(() => Float)
  percentage: number;

  @Field(() => Float)
  successRate: number;
}

@ObjectType()
export class TimeSeriesData {
  @Field()
  date: string;

  @Field(() => Float)
  value: number;
}

@ObjectType()
export class WithdrawalAnalytics {
  @Field(() => Float)
  totalVolume: number;

  @Field(() => Int)
  totalTransactions: number;

  @Field(() => Float)
  averageAmount: number;

  @Field(() => [WithdrawalPattern])
  patterns: WithdrawalPattern[];

  @Field(() => [TimeSeriesData])
  volumeTrend: TimeSeriesData[];

  @Field(() => Float)
  successRate: number;

  @Field(() => Float)
  averageProcessingTime: number;

  @Field(() => [FailureAnalysis])
  failureAnalysis: FailureAnalysis[];
}

@ObjectType()
export class WithdrawalPattern {
  @Field()
  pattern: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  volume: number;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class FailureAnalysis {
  @Field()
  reason: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class TradingActivity {
  @Field(() => Float)
  totalBuyVolume: number;

  @Field(() => Float)
  totalSellVolume: number;

  @Field(() => Int)
  totalTrades: number;

  @Field(() => Float)
  averageTradeSize: number;

  @Field(() => [PopularTradingPair])
  popularPairs: PopularTradingPair[];

  @Field(() => [TimeSeriesData])
  volumeTrend: TimeSeriesData[];

  @Field(() => Float)
  totalFeesGenerated: number;

  @Field(() => [UserSegmentData])
  byUserSegment: UserSegmentData[];
}

@ObjectType()
export class PopularTradingPair {
  @Field()
  pair: string;

  @Field(() => Int)
  tradeCount: number;

  @Field(() => Float)
  volume: number;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class UserSegmentData {
  @Field()
  segment: string;

  @Field(() => Int)
  userCount: number;

  @Field(() => Float)
  totalVolume: number;

  @Field(() => Float)
  averageTradeSize: number;
}

// ================ USER ACTIVITY ANALYTICS TYPES ================

// Define ActivitySummary and ActivityDetails BEFORE UserActivitySummary to avoid circular dependency
@ObjectType()
export class ActivitySummary {
  @Field(() => Int)
  uniqueActiveUsersLast24h: number;

  @Field(() => Int)
  uniqueActiveUsersLastWeek: number;

  @Field(() => Float)
  growthRate24h: number;

  @Field(() => Float)
  growthRateWeek: number;

  @Field(() => Int)
  totalOrdersLast24h: number;

  @Field(() => Int)
  totalOrdersLastWeek: number;
}

@ObjectType()
export class ActivityDetails {
  @Field(() => Int)
  uniqueUsers: number;

  @Field(() => Int)
  totalOrders: number;

  @Field(() => Float)
  totalVolume: number;

  @Field(() => [ActiveUserDetails])
  topActiveUsers: ActiveUserDetails[];
}

@ObjectType()
export class UserActivitySummary {
  @Field(() => ActivitySummary)
  summary: ActivitySummary;

  @Field(() => ActivityDetails)
  last24Hours: ActivityDetails;

  @Field(() => ActivityDetails)
  lastWeek: ActivityDetails;
}

@ObjectType()
export class UserActivityDetails {
  @Field(() => Int)
  uniqueUsers: number;

  @Field(() => Int)
  totalOrders: number;

  @Field(() => Float)
  totalVolume: number;

  @Field(() => [ActiveUserDetails])
  topActiveUsers: ActiveUserDetails[];

  @Field(() => [TimeSeriesData])
  activityTrend: TimeSeriesData[];
}

@ObjectType()
export class ActiveUserDetails {
  @Field(() => ID)
  userId: string;

  @Field()
  email: string;

  @Field(() => Int)
  orderCount: number;

  @Field(() => Float)
  totalVolume: number;

  @Field(() => [UserOrder])
  recentOrders: UserOrder[];
}

@ObjectType()
export class UserOrder {
  @Field(() => ID)
  orderId: string;

  @Field()
  pair: string;

  @Field(() => Float)
  amount: number;

  @Field()
  type: string;

  @Field()
  status: string;

  @Field(() => Float)
  price: number;

  @Field()
  timePlaced: Date;
}

// ================ WALLET FUNDS SUMMARY TYPE ================

@ObjectType()
export class WalletFundsSummary {
  @Field()
  totalAssetsUsd: string;

  @Field()
  hotWalletBalanceUsd: string;

  @Field()
  coldStorageBalanceUsd: string;

  @Field()
  currentUsdValue: string;

  @Field()
  totalPlatformAumUsd: string;
}

// ================ TRADING PAIRS TYPES ================

export enum TradingGroupState {
  ENABLED = 'ENABLED',
  DISABLED = 'DISABLED',
}

@ObjectType()
export class TradingPair {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  baseCoinId: string;

  @Field()
  quoteCoinId: string;

  @Field()
  baseCoinName: string;

  @Field()
  quoteCoinName: string;

  @Field()
  baseCoinSymbol: string;

  @Field()
  quoteCoinSymbol: string;

  @Field(() => Int)
  pricePrecision: number;

  @Field(() => Int)
  amountPrecision: number;

  @Field(() => Float)
  minPrice: number;

  @Field(() => Float)
  maxPrice: number;

  @Field(() => Float)
  minAmount: number;

  @Field(() => Float)
  tradingFees: number;

  @Field(() => String)
  state: TradingGroupState;

  @Field()
  createdAt: Date;

  @Field({ nullable: true })
  updatedAt?: Date;

  @Field({ nullable: true })
  deletedAt?: Date;
}

@ObjectType()
export class TradingPairPagination {
  @Field(() => [TradingPair])
  data: TradingPair[];

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  page: number;

  @Field(() => Int)
  limit: number;

  @Field(() => Int)
  totalPages: number;
}

@InputType()
export class CreateTradingPairInput {
  @Field()
  name: string;

  @Field()
  baseCoinId: string;

  @Field()
  quoteCoinId: string;

  @Field(() => Int)
  pricePrecision: number;

  @Field(() => Int)
  amountPrecision: number;

  @Field(() => Float, { nullable: true })
  minPrice?: number;

  @Field(() => Float, { nullable: true })
  maxPrice?: number;

  @Field(() => Float, { nullable: true })
  minAmount?: number;

  @Field(() => Float, { nullable: true })
  tradingFees?: number;

  @Field(() => String, { nullable: true })
  state?: TradingGroupState;
}

@InputType()
export class UpdateTradingPairInput {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  baseCoinId?: string;

  @Field({ nullable: true })
  quoteCoinId?: string;

  @Field(() => Int, { nullable: true })
  pricePrecision?: number;

  @Field(() => Int, { nullable: true })
  amountPrecision?: number;

  @Field(() => Float, { nullable: true })
  minPrice?: number;

  @Field(() => Float, { nullable: true })
  maxPrice?: number;

  @Field(() => Float, { nullable: true })
  minAmount?: number;

  @Field(() => Float, { nullable: true })
  tradingFees?: number;

  @Field(() => String, { nullable: true })
  state?: TradingGroupState;
}

@InputType()
export class TradingPairFilter {
  @Field({ nullable: true })
  search?: string;
}

// ================ ORDER MANAGEMENT TYPES ================

@ObjectType()
export class OrderStatusAnalytics {
  @Field()
  status: string;

  @Field(() => Int)
  count: number;

  @Field()
  volume: string;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class OrderTypeAnalytics {
  @Field()
  type: string;

  @Field(() => Int)
  count: number;

  @Field()
  volume: string;

  @Field(() => Float)
  percentage: number;
}

@ObjectType()
export class TradingPairAnalytics {
  @Field()
  pair: string;

  @Field(() => Int)
  count: number;

  @Field()
  volume: string;

  @Field()
  averagePrice: string;
}

@ObjectType()
export class HourlyActivityAnalytics {
  @Field()
  hour: string;

  @Field(() => Int)
  orders: number;

  @Field()
  volume: string;
}

@ObjectType()
export class DailyTrendAnalytics {
  @Field()
  date: string;

  @Field(() => Int)
  orders: number;

  @Field()
  volume: string;
}

@ObjectType()
export class UserSegmentAnalytics {
  @Field()
  segment: string;

  @Field(() => Float)
  averageAmount: number;

  @Field(() => Int)
  count: number;

  @Field()
  volume: string;
}

@ObjectType()
export class OrderManagementAnalytics {
  @Field()
  totalVolumeUsd: string;

  @Field(() => Int)
  totalOrders: number;

  @Field(() => Float)
  averageOrderUsd: number;

  @Field(() => Int)
  uniqueUsers: number;

  @Field(() => Float)
  fillRate: number;

  @Field(() => Float)
  averageFillTimeMinutes: number;

  @Field(() => [OrderStatusAnalytics])
  byStatus: OrderStatusAnalytics[];

  @Field(() => [OrderTypeAnalytics])
  byOrderType: OrderTypeAnalytics[];

  @Field(() => [TradingPairAnalytics])
  topTradingPairs: TradingPairAnalytics[];

  @Field(() => [HourlyActivityAnalytics])
  hourlyActivity: HourlyActivityAnalytics[];

  @Field(() => [DailyTrendAnalytics])
  dailyTrends: DailyTrendAnalytics[];

  @Field(() => [UserSegmentAnalytics])
  byUserSegment: UserSegmentAnalytics[];
}

// ================ USER ORDER DETAILS TYPES ================

@ObjectType()
export class UserOrderDetailsDto {
  @Field(() => String)
  userId: string;

  @Field(() => String)
  email: string;

  @Field(() => String, { nullable: true })
  firstName?: string | null;

  @Field(() => String, { nullable: true })
  lastName?: string | null;

  @Field(() => String)
  orderId: string;

  @Field(() => String)
  pair: string;

  @Field(() => String)
  amount: string;

  @Field(() => String)
  orderType: string;

  @Field(() => String)
  status: string;

  @Field(() => String)
  price: string;

  @Field(() => Date)
  timePlaced: Date;

  @Field(() => Date, { nullable: true })
  timeUpdated?: Date | null;
}

// ================ LEDGER BALANCES TYPES ================

@ObjectType()
export class LedgerBalance {
  @Field(() => ID)
  id: string;

  @Field()
  operation: string;

  @Field(() => Float)
  amount: number;

  @Field(() => Float)
  fee: number;

  @Field(() => Float)
  gasFee: number;

  @Field(() => Float)
  commission: number;

  @Field(() => Float)
  userBalance: number;

  @Field(() => ID)
  userId: string;

  @Field()
  userEmail: string;

  @Field({ nullable: true })
  userFirstName?: string;

  @Field({ nullable: true })
  userLastName?: string;

  @Field()
  coinSymbol: string;

  @Field()
  coinName: string;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class PaginatedLedgerBalances {
  @Field(() => [LedgerBalance])
  data: LedgerBalance[];

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  page: number;

  @Field(() => Int)
  limit: number;

  @Field(() => Int)
  totalPages: number;

  @Field(() => Boolean)
  hasNext: boolean;

  @Field(() => Boolean)
  hasPrev: boolean;
}

// ================ SOLVENCY TYPES ================

@ObjectType()
export class AssetSolvency {
  @Field()
  asset: string;

  @Field()
  totalLiabilities: string;

  @Field()
  totalAssets: string;

  @Field()
  solvencyRatio: string;

  @Field()
  difference: string;
}

@ObjectType()
export class Solvency {
  @Field()
  totalLiabilitiesUsd: string;

  @Field()
  totalAssetsUsd: string;

  @Field()
  solvencyRatio: string;

  @Field()
  differenceUsd: string;

  @Field(() => [AssetSolvency])
  byAsset: AssetSolvency[];
}
