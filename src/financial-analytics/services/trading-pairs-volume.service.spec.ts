import { Test, TestingModule } from '@nestjs/testing';
import { TradingPairsService } from './trading-pairs.service';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('TradingPairsService - Volume Methods', () => {
  let service: TradingPairsService;
  let prismaService: PrismaService;
  let ordersPrismaService: OrdersPrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TradingPairsService,
        {
          provide: PrismaService,
          useValue: {
            tradingGroup: {
              findUnique: jest.fn(),
              findMany: jest.fn(),
            },
          },
        },
        {
          provide: OrdersPrismaService,
          useValue: {
            orders: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TradingPairsService>(TradingPairsService);
    prismaService = module.get<PrismaService>(PrismaService);
    ordersPrismaService = module.get<OrdersPrismaService>(OrdersPrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getTradingPairVolume24h', () => {
    it('should return 24-hour volume and fees for a trading pair', async () => {
      const tradingPairId = 'test-id';
      const mockTradingPair = {
        id: tradingPairId,
        name: 'BTC/USDT',
        tradingFees: 0.1,
        Coins_TradingGroup_baseCoinIdToCoins: { symbol: 'BTC' },
        Coins_TradingGroup_quoteCoinIdToCoins: { symbol: 'USDT' },
      };
      
      const mockOrders = [
        { id: 'order-1', size: '1', price: '50000', created_at: new Date() },
        { id: 'order-2', size: '2', price: '50000', created_at: new Date() },
      ];
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(mockTradingPair);
      (ordersPrismaService.orders.findMany as jest.Mock).mockResolvedValue(mockOrders);
      
      const result = await service.getTradingPairVolume24h(tradingPairId);
      
      expect(result).toEqual({
        id: tradingPairId,
        name: 'BTC/USDT',
        baseCoinSymbol: 'BTC',
        quoteCoinSymbol: 'USDT',
        volume24h: '150000.00000000',
        volume24hUsd: '150,000.00',
        fees24hUsd: '150.00',
        tradeCount24h: 2,
      });
      
      expect(prismaService.tradingGroup.findUnique).toHaveBeenCalledWith({
        where: { id: tradingPairId },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });
    });

    it('should throw NotFoundException when trading pair is not found', async () => {
      const tradingPairId = 'non-existent-id';
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(null);
      
      await expect(service.getTradingPairVolume24h(tradingPairId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getAllTradingPairsVolume24h', () => {
    it('should return 24-hour volume and fees for all trading pairs', async () => {
      const mockTradingPairs = [
        {
          id: 'pair-1',
          name: 'BTC/USDT',
          tradingFees: 0.1,
          Coins_TradingGroup_baseCoinIdToCoins: { symbol: 'BTC' },
          Coins_TradingGroup_quoteCoinIdToCoins: { symbol: 'USDT' },
        },
        {
          id: 'pair-2',
          name: 'ETH/USDT',
          tradingFees: 0.1,
          Coins_TradingGroup_baseCoinIdToCoins: { symbol: 'ETH' },
          Coins_TradingGroup_quoteCoinIdToCoins: { symbol: 'USDT' },
        },
      ];
      
      const mockOrders = [
        { id: 'order-1', market: 'BTC/USDT', size: '1', price: '50000', created_at: new Date() },
        { id: 'order-2', market: 'BTC/USDT', size: '2', price: '50000', created_at: new Date() },
        { id: 'order-3', market: 'ETH/USDT', size: '10', price: '3000', created_at: new Date() },
      ];
      
      (prismaService.tradingGroup.findMany as jest.Mock).mockResolvedValue(mockTradingPairs);
      (ordersPrismaService.orders.findMany as jest.Mock).mockResolvedValue(mockOrders);
      
      const result = await service.getAllTradingPairsVolume24h();
      
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'pair-1',
        name: 'BTC/USDT',
        baseCoinSymbol: 'BTC',
        quoteCoinSymbol: 'USDT',
        volume24h: '150000.00000000',
        volume24hUsd: '150,000.00',
        fees24hUsd: '150.00',
        tradeCount24h: 2,
      });
      
      expect(result[1]).toEqual({
        id: 'pair-2',
        name: 'ETH/USDT',
        baseCoinSymbol: 'ETH',
        quoteCoinSymbol: 'USDT',
        volume24h: '30000.00000000',
        volume24hUsd: '30,000.00',
        fees24hUsd: '30.00',
        tradeCount24h: 1,
      });
    });
  });
});