import { ApiProperty } from '@nestjs/swagger';

class OrderStatusCount {
  @ApiProperty()
  pending: number;

  @ApiProperty()
  filled: number;

  @ApiProperty()
  other: number;
}

class CurrencyVolume {
  @ApiProperty()
  currency: string;

  @ApiProperty()
  volume: string;
}

class DepositWithdrawalData {
  @ApiProperty()
  date: string;

  @ApiProperty()
  deposits: string;

  @ApiProperty()
  withdrawals: string;
}

class UserGrowthData {
  @ApiProperty()
  date: string;

  @ApiProperty()
  count: number;
}

class TradingVolumeData {
  @ApiProperty()
  date: string;

  @ApiProperty()
  volume: string;
}

export class AdminDashboardDto {
  @ApiProperty()
  totalPendingKyc: number;

  @ApiProperty()
  totalUsers: number;

  @ApiProperty()
  ordersLast24h: number;

  @ApiProperty({
    example: { buy: 15200, sell: 13300 },
    description: 'Buy/sell order count bifurcation in last 24 hours',
  })
  ordersLast24hByType: {
    buy: number;
    sell: number;
  };

  @ApiProperty({ type: OrderStatusCount })
  ordersLast24hByStatus: {
    pending: number;
    filled: number;
    other: number;
  };

  @ApiProperty()
  depositsLast24hUsd: string;

  @ApiProperty()
  withdrawalsLast24hUsd: string;

  @ApiProperty()
  feeRevenueLast24hUsd: string;

  @ApiProperty()
  userGrowthLast24h: number;

  @ApiProperty()
  tradingVolumeLast24hUsd: string;

  @ApiProperty({ type: [CurrencyVolume] })
  tradingVolumeByCurrency: Array<{ currency: string; volume: string }>;

  @ApiProperty()
  depositWithdrawalComparison: {
    deposits: string;
    withdrawals: string;
    netFlow: string;
  };

  @ApiProperty({ type: [DepositWithdrawalData] })
  depositWithdrawalTrends: Array<{ date: string; deposits: string; withdrawals: string }>;
  
  // Add new fields for trading volume in different currencies
  @ApiProperty()
  tradingVolumeLast24hBtc?: string;
  
  @ApiProperty()
  tradingVolumeLast24hEth?: string;
  
  @ApiProperty()
  tradingVolumeLast24hSol?: string;
}

export class AnalyticsDataDto {
  @ApiProperty({ type: [UserGrowthData] })
  userGrowth: Array<{ date: string; count: number }>;

  @ApiProperty({ type: [TradingVolumeData] })
  tradingVolume: Array<{ date: string; volume: string }>;

  @ApiProperty({ type: [DepositWithdrawalData] })
  depositWithdrawal: Array<{ date: string; deposits: string; withdrawals: string }>;
}

export enum TimeGranularity {
  DAILY = 'DAILY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}