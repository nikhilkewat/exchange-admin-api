import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let ordersPrismaService: OrdersPrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: PrismaService,
          useValue: {
            users: {
              count: jest.fn(),
              aggregate: jest.fn(),
            },
            deposits: {
              aggregate: jest.fn(),
            },
            withdraws: {
              aggregate: jest.fn(),
            },
          },
        },
        {
          provide: OrdersPrismaService,
          useValue: {
            orders: {
              count: jest.fn(),
              findMany: jest.fn(), // Add findMany mock
              aggregate: jest.fn(),
            },
            trades: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    ordersPrismaService = module.get<OrdersPrismaService>(OrdersPrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOrdersCountByTypeLast24h', () => {
    it('should correctly count buy and sell orders based on bid field', async () => {
      // Mock the orders data with bid field
      const mockOrders = [
        { order_type: 'LIMIT', bid: true },   // Buy order
        { order_type: 'MARKET', bid: true },  // Buy order
        { order_type: 'LIMIT', bid: false },  // Sell order
        { order_type: 'MARKET', bid: false }, // Sell order
        { order_type: 'LIMIT', bid: true },   // Buy order
        { order_type: 'STOP', bid: false },   // Sell order
      ];

      jest.spyOn(ordersPrismaService.orders, 'findMany').mockResolvedValue(mockOrders as any);

      const result = await (service as any).getOrdersCountByTypeLast24h();

      expect(result).toEqual({
        buy: 3,
        sell: 3,
      });
      
      // Verify the method was called with correct parameters
      expect(ordersPrismaService.orders.findMany).toHaveBeenCalledWith({
        where: {
          created_at: expect.any(Object),
          deleted_at: null,
        },
        select: {
          order_type: true,
          bid: true,
        },
      });
    });

    it('should handle orders with null bid values', async () => {
      // Mock the orders data with some null bid values
      const mockOrders = [
        { order_type: 'LIMIT', bid: true },   // Buy order
        { order_type: 'MARKET', bid: null },  // Unknown order
        { order_type: 'LIMIT', bid: false },  // Sell order
        { order_type: 'STOP', bid: undefined }, // Unknown order
      ];

      jest.spyOn(ordersPrismaService.orders, 'findMany').mockResolvedValue(mockOrders as any);

      const result = await (service as any).getOrdersCountByTypeLast24h();

      expect(result).toEqual({
        buy: 1,
        sell: 1,
      });
    });

    it('should return zero counts when no orders exist', async () => {
      // Mock empty orders data
      jest.spyOn(ordersPrismaService.orders, 'findMany').mockResolvedValue([]);

      const result = await (service as any).getOrdersCountByTypeLast24h();

      expect(result).toEqual({
        buy: 0,
        sell: 0,
      });
    });
  });

  describe('getOrdersCountLast24h', () => {
    it('should correctly count orders in the last 24 hours excluding deleted orders', async () => {
      const mockCount = 24;
      
      // Mock the orders count method to return our test value
      jest.spyOn(ordersPrismaService.orders, 'count').mockResolvedValue(mockCount);

      const result = await (service as any).getOrdersCountLast24h();

      expect(result).toBe(24);
      
      // Verify the method was called with correct parameters including deleted_at filter
      expect(ordersPrismaService.orders.count).toHaveBeenCalledWith({
        where: {
          created_at: expect.any(Object),
          deleted_at: null,
        },
      });
    });
  });

  describe('getOrdersCountByStatusLast24h', () => {
    it('should correctly count orders by status', async () => {
      // Mock the orders data with different statuses
      const mockOrders = [
        { status: 'PENDING' },
        { status: 'FILLED' },
        { status: 'PENDING' },
        { status: 'CANCELED' },
        { status: 'FILLED' },
        { status: 'REJECTED' },
      ];

      jest.spyOn(ordersPrismaService.orders, 'findMany').mockResolvedValue(mockOrders as any);

      const result = await (service as any).getOrdersCountByStatusLast24h();

      expect(result).toEqual({
        pending: 2,
        filled: 2,
        other: 2,
      });
      
      // Verify the method was called with correct parameters
      expect(ordersPrismaService.orders.findMany).toHaveBeenCalledWith({
        where: {
          created_at: expect.any(Object),
          deleted_at: null,
        },
        select: {
          status: true,
        },
      });
    });

    it('should return zero counts when no orders exist', async () => {
      // Mock empty orders data
      jest.spyOn(ordersPrismaService.orders, 'findMany').mockResolvedValue([]);

      const result = await (service as any).getOrdersCountByStatusLast24h();

      expect(result).toEqual({
        pending: 0,
        filled: 0,
        other: 0,
      });
    });

    it('should handle orders with null status values', async () => {
      // Mock the orders data with some null status values
      const mockOrders = [
        { status: 'PENDING' },
        { status: null },
        { status: 'FILLED' },
        { status: undefined },
      ];

      jest.spyOn(ordersPrismaService.orders, 'findMany').mockResolvedValue(mockOrders as any);

      const result = await (service as any).getOrdersCountByStatusLast24h();

      expect(result).toEqual({
        pending: 1,
        filled: 1,
        other: 2,
      });
    });
  });

  describe('getTradingVolumeLast24hInBtc', () => {
    it('should correctly calculate trading volume in BTC', async () => {
      // Mock the trades data
      const mockTrades = [
        { price: '50000', size: '2' }, // 100,000 USD
        { price: '45000', size: '1' }, // 45,000 USD
      ];

      jest.spyOn(ordersPrismaService.trades, 'findMany').mockResolvedValue(mockTrades as any);

      const result = await (service as any).getTradingVolumeLast24hInBtc();

      // Total USD volume = 145,000 USD
      // With rate 1 USD = 0.000025 BTC, total = 3.625 BTC
      expect(result).toBe('3.625000 BTC');
    });

    it('should return zero when no trades exist', async () => {
      // Mock empty trades data
      jest.spyOn(ordersPrismaService.trades, 'findMany').mockResolvedValue([]);

      const result = await (service as any).getTradingVolumeLast24hInBtc();

      expect(result).toBe('0.000000 BTC');
    });
  });

  describe('getTradingVolumeLast24hInEth', () => {
    it('should correctly calculate trading volume in ETH', async () => {
      // Mock the trades data
      const mockTrades = [
        { price: '50000', size: '2' }, // 100,000 USD
        { price: '45000', size: '1' }, // 45,000 USD
      ];

      jest.spyOn(ordersPrismaService.trades, 'findMany').mockResolvedValue(mockTrades as any);

      const result = await (service as any).getTradingVolumeLast24hInEth();

      // Total USD volume = 145,000 USD
      // With rate 1 USD = 0.0005 ETH, total = 72.5 ETH
      expect(result).toBe('72.5000 ETH');
    });

    it('should return zero when no trades exist', async () => {
      // Mock empty trades data
      jest.spyOn(ordersPrismaService.trades, 'findMany').mockResolvedValue([]);

      const result = await (service as any).getTradingVolumeLast24hInEth();

      expect(result).toBe('0.0000 ETH');
    });
  });

  describe('getTradingVolumeLast24hInSol', () => {
    it('should correctly calculate trading volume in SOL', async () => {
      // Mock the trades data
      const mockTrades = [
        { price: '50000', size: '2' }, // 100,000 USD
        { price: '45000', size: '1' }, // 45,000 USD
      ];

      jest.spyOn(ordersPrismaService.trades, 'findMany').mockResolvedValue(mockTrades as any);

      const result = await (service as any).getTradingVolumeLast24hInSol();

      // Total USD volume = 145,000 USD
      // With rate 1 USD = 0.01 SOL, total = 1,450 SOL
      expect(result).toBe('1,450.00 SOL');
    });

    it('should return zero when no trades exist', async () => {
      // Mock empty trades data
      jest.spyOn(ordersPrismaService.trades, 'findMany').mockResolvedValue([]);

      const result = await (service as any).getTradingVolumeLast24hInSol();

      expect(result).toBe('0.00 SOL');
    });
  });

  describe('getAdminDashboardMetrics', () => {
    it('should return dashboard metrics', async () => {
      // Mock all the private methods
      jest.spyOn(service as any, 'getPendingKycCount').mockResolvedValue(125);
      jest.spyOn(service as any, 'getTotalUsers').mockResolvedValue(15000);
      jest.spyOn(service as any, 'getOrdersCountLast24h').mockResolvedValue(24); // Updated from 28500 to 24 to match the sum of byType counts
      jest.spyOn(service as any, 'getOrdersCountByTypeLast24h').mockResolvedValue({ buy: 12, sell: 12 }); // Updated values
      jest.spyOn(service as any, 'getOrdersCountByStatusLast24h').mockResolvedValue({ pending: 20, filled: 4, other: 0 }); // Updated values
      jest.spyOn(service as any, 'getDepositsVolumeLast24h').mockResolvedValue('15,750,000.00');
      jest.spyOn(service as any, 'getWithdrawalsVolumeLast24h').mockResolvedValue('12,500,000.00');
      jest.spyOn(service as any, 'getFeeRevenueLast24h').mockResolvedValue('250,000.00');
      jest.spyOn(service as any, 'getUserGrowthLast24h').mockResolvedValue(1250);
      jest.spyOn(service as any, 'getTradingVolumeLast24h').mockResolvedValue('45,680,000.00 USD'); // Updated with suffix
      jest.spyOn(service as any, 'getTradingVolumeLast24hInBtc').mockResolvedValue('1,142.000000 BTC'); // Add BTC volume with suffix
      jest.spyOn(service as any, 'getTradingVolumeLast24hInEth').mockResolvedValue('22,840.0000 ETH'); // Add ETH volume with suffix
      jest.spyOn(service as any, 'getTradingVolumeLast24hInSol').mockResolvedValue('456,800.00 SOL'); // Add SOL volume with suffix
      jest.spyOn(service as any, 'getTradingVolumeByCurrencyLast24h').mockResolvedValue([
        { currency: 'BTC', volume: '12,500,000.00' },
        { currency: 'ETH', volume: '8,750,000.00' },
        { currency: 'USDT', volume: '24,430,000.00' },
      ]);
      jest.spyOn(service as any, 'getDepositWithdrawalTrends').mockResolvedValue([
        { date: '2025-01-10', deposits: '2,500,000.00', withdrawals: '1,800,000.00' },
        { date: '2025-01-11', deposits: '3,200,000.00', withdrawals: '2,100,000.00' },
        { date: '2025-01-12', deposits: '1,800,000.00', withdrawals: '3,200,000.00' },
        { date: '2025-01-13', deposits: '4,100,000.00', withdrawals: '2,500,000.00' },
        { date: '2025-01-14', deposits: '3,150,000.00', withdrawals: '1,900,000.00' },
      ]);

      const result = await service.getAdminDashboardMetrics();

      expect(result).toEqual({
        totalPendingKyc: 125,
        totalUsers: 15000,
        ordersLast24h: 24, // Updated to match the sum of byType counts
        ordersLast24hByType: {
          buy: 12,
          sell: 12,
        },
        ordersLast24hByStatus: {
          pending: 20,
          filled: 4,
          other: 0,
        },
        depositsLast24hUsd: '15,750,000.00',
        withdrawalsLast24hUsd: '12,500,000.00',
        feeRevenueLast24hUsd: '250,000.00',
        userGrowthLast24h: 1250,
        tradingVolumeLast24hUsd: '45,680,000.00 USD', // Updated with suffix
        tradingVolumeLast24hBtc: '1,142.000000 BTC', // Add BTC volume with suffix
        tradingVolumeLast24hEth: '22,840.0000 ETH', // Add ETH volume with suffix
        tradingVolumeLast24hSol: '456,800.00 SOL', // Add SOL volume with suffix
        tradingVolumeByCurrency: [
          { currency: 'BTC', volume: '12,500,000.00' },
          { currency: 'ETH', volume: '8,750,000.00' },
          { currency: 'USDT', volume: '24,430,000.00' },
        ],
        depositWithdrawalComparison: {
          deposits: '15,750,000.00',
          withdrawals: '12,500,000.00',
          netFlow: '3,250,000.00',
        },
        depositWithdrawalTrends: [
          { date: '2025-01-10', deposits: '2,500,000.00', withdrawals: '1,800,000.00' },
          { date: '2025-01-11', deposits: '3,200,000.00', withdrawals: '2,100,000.00' },
          { date: '2025-01-12', deposits: '1,800,000.00', withdrawals: '3,200,000.00' },
          { date: '2025-01-13', deposits: '4,100,000.00', withdrawals: '2,500,000.00' },
          { date: '2025-01-14', deposits: '3,150,000.00', withdrawals: '1,900,000.00' },
        ],
      });
    });
  });
});