import { Test, TestingModule } from '@nestjs/testing';
import { RevenueAnalyticsService } from './revenue-analytics.service';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';

describe('RevenueAnalyticsService', () => {
  let service: RevenueAnalyticsService;
  let ordersPrisma: OrdersPrismaService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RevenueAnalyticsService,
        {
          provide: PrismaService,
          useValue: {
            trades: {
              findMany: jest.fn(),
            },
            withdraws: {
              findMany: jest.fn(),
            },
            deposits: {
              findMany: jest.fn(),
            },
            coins: {
              findMany: jest.fn(),
            },
          },
        },
        {
          provide: OrdersPrismaService,
          useValue: {
            trades: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<RevenueAnalyticsService>(RevenueAnalyticsService);
    ordersPrisma = module.get<OrdersPrismaService>(OrdersPrismaService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getRevenueAnalytics', () => {
    it('should calculate total revenue from trading, withdrawal, and deposit fees', async () => {
      const mockTrades = [
        {
          id: 'trade-1',
          price: '42000.00',
          size: '1.0',
          makerFee: '0.001',
          takerFee: '0.001',
          trade_timestamp: new Date(),
          makerId: 'maker-1',
          takerId: 'taker-1',
        },
      ];

      const mockWithdrawals = [
        {
          id: 'withdrawal-1',
          userId: 'user-1',
          coinId: 'coin-1',
          fee: 0.0005,
          createdAt: new Date(),
          amount: 1.0,
        },
      ];

      const mockDeposits = [
        {
          id: 'deposit-1',
          userId: 'user-1',
          coinId: 'coin-1',
          fee: 0.0,
          createdAt: new Date(),
          amount: 1.0,
        },
      ];

      const mockCoins = [
        {
          id: 'coin-1',
          symbol: 'BTC',
          priceUsd: '42000.00',
        },
      ];

      (ordersPrisma.trades.findMany as jest.Mock).mockResolvedValue(mockTrades);
      (prisma.withdraws.findMany as jest.Mock).mockResolvedValue(mockWithdrawals);
      (prisma.deposits.findMany as jest.Mock).mockResolvedValue(mockDeposits);
      (prisma.coins.findMany as jest.Mock).mockResolvedValue(mockCoins);

      const result = await service.getRevenueAnalytics({});

      expect(result).toHaveProperty('totalRevenueUsd');
      expect(result).toHaveProperty('tradingFeesUsd');
      expect(result).toHaveProperty('withdrawalFeesUsd');
      expect(result).toHaveProperty('otherRevenueUsd');
      expect(result).toHaveProperty('bySource');
      expect(result).toHaveProperty('dailyTrends');
    });

    it('should filter by date range when provided', async () => {
      const queryDto = {
        startDate: '2025-01-01',
        endDate: '2025-01-31',
      };

      (ordersPrisma.trades.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.withdraws.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.deposits.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.coins.findMany as jest.Mock).mockResolvedValue([]);

      await service.getRevenueAnalytics(queryDto);

      expect(ordersPrisma.trades.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            trade_timestamp: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );

      expect(prisma.withdraws.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            createdAt: {
              gte: expect.any(Date),
              lte: expect.any(Date),
            },
          }),
        }),
      );
    });
  });
});