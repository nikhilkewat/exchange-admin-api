import { Test, TestingModule } from '@nestjs/testing';
import { TransactionAnalyticsService } from './transaction-analytics.service';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';

describe('TransactionAnalyticsService', () => {
  let service: TransactionAnalyticsService;
  let ordersPrisma: OrdersPrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionAnalyticsService,
        {
          provide: PrismaService,
          useValue: {
            userWalletTransaction: {
              findMany: jest.fn(),
            },
            userWallet: {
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

    service = module.get<TransactionAnalyticsService>(
      TransactionAnalyticsService,
    );
    ordersPrisma = module.get<OrdersPrismaService>(OrdersPrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('get24HourTradingVolume', () => {
    it('should calculate 24-hour trading volume correctly', async () => {
      // Mock the current date
      const now = new Date('2025-09-19T12:00:00Z');
      const twentyFourHoursAgo = new Date('2025-09-18T12:00:00Z');

      jest.useFakeTimers();
      jest.setSystemTime(now);

      const mockTrades = [
        {
          size: '1.5',
          price: '50000',
          timestamp: BigInt(1726747200000),
        },
        {
          size: '2.0',
          price: '45000',
          timestamp: BigInt(1726743600000),
        },
      ];

      (ordersPrisma.trades.findMany as jest.Mock).mockResolvedValue(mockTrades);

      const result = await service.get24HourTradingVolume();

      expect(result).toEqual({
        volume24h: '165000.00000000',
        volume24hUsd: '165,000.00',
      });

      expect(ordersPrisma.trades.findMany).toHaveBeenCalledWith({
        where: {
          deleted_at: null,
          trade_timestamp: {
            gte: twentyFourHoursAgo,
          },
        },
        select: {
          size: true,
          price: true,
          timestamp: true,
        },
      });

      // Restore real timers
      jest.useRealTimers();
    });

    it('should handle empty trade data', async () => {
      (ordersPrisma.trades.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.get24HourTradingVolume();

      expect(result).toEqual({
        volume24h: '0.00000000',
        volume24hUsd: '0.00',
      });
    });
  });
});
