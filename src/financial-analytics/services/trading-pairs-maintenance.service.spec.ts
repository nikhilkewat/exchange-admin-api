import { Test, TestingModule } from '@nestjs/testing';
import { TradingPairsMaintenanceService } from './trading-pairs-maintenance.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TradingPairsMaintenanceService', () => {
  let service: TradingPairsMaintenanceService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TradingPairsMaintenanceService,
        {
          provide: PrismaService,
          useValue: {
            tradingGroup: {
              findUnique: jest.fn(),
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TradingPairsMaintenanceService>(TradingPairsMaintenanceService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isTradingPairInMaintenance', () => {
    it('should return true when trading pair is in DISABLED state', async () => {
      const tradingPairId = 'test-id';
      const mockTradingPair = { state: 'DISABLED' };
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(mockTradingPair);
      
      const result = await service.isTradingPairInMaintenance(tradingPairId);
      
      expect(result).toBe(true);
      expect(prismaService.tradingGroup.findUnique).toHaveBeenCalledWith({
        where: { id: tradingPairId },
        select: { state: true },
      });
    });

    it('should return false when trading pair is in ENABLED state', async () => {
      const tradingPairId = 'test-id';
      const mockTradingPair = { state: 'ENABLED' };
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(mockTradingPair);
      
      const result = await service.isTradingPairInMaintenance(tradingPairId);
      
      expect(result).toBe(false);
      expect(prismaService.tradingGroup.findUnique).toHaveBeenCalledWith({
        where: { id: tradingPairId },
        select: { state: true },
      });
    });

    it('should throw NotFoundException when trading pair is not found', async () => {
      const tradingPairId = 'non-existent-id';
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(null);
      
      await expect(service.isTradingPairInMaintenance(tradingPairId)).rejects.toThrow('Trading pair with ID non-existent-id not found');
    });
  });

  describe('getAllPairsInMaintenance', () => {
    it('should return array of trading pair IDs in maintenance mode', async () => {
      const mockDisabledPairs = [
        { id: 'pair-1' },
        { id: 'pair-2' },
        { id: 'pair-3' },
      ];
      
      (prismaService.tradingGroup.findMany as jest.Mock).mockResolvedValue(mockDisabledPairs);
      
      const result = await service.getAllPairsInMaintenance();
      
      expect(result).toEqual(['pair-1', 'pair-2', 'pair-3']);
      expect(prismaService.tradingGroup.findMany).toHaveBeenCalledWith({
        where: { state: 'DISABLED' },
        select: { id: true },
      });
    });

    it('should return empty array when no pairs are in maintenance mode', async () => {
      (prismaService.tradingGroup.findMany as jest.Mock).mockResolvedValue([]);
      
      const result = await service.getAllPairsInMaintenance();
      
      expect(result).toEqual([]);
    });
  });

  describe('getMaintenanceDetails', () => {
    it('should return detailed information about pairs in maintenance mode', async () => {
      const mockDisabledPairs = [
        {
          id: 'pair-1',
          name: 'BTC/USDT',
          updatedAt: new Date('2023-01-01'),
          Coins_TradingGroup_baseCoinIdToCoins: { symbol: 'BTC' },
          Coins_TradingGroup_quoteCoinIdToCoins: { symbol: 'USDT' },
        },
        {
          id: 'pair-2',
          name: 'ETH/USDT',
          updatedAt: new Date('2023-01-02'),
          Coins_TradingGroup_baseCoinIdToCoins: { symbol: 'ETH' },
          Coins_TradingGroup_quoteCoinIdToCoins: { symbol: 'USDT' },
        },
      ];
      
      (prismaService.tradingGroup.findMany as jest.Mock).mockResolvedValue(mockDisabledPairs);
      
      const result = await service.getMaintenanceDetails();
      
      expect(result).toEqual([
        {
          id: 'pair-1',
          name: 'BTC/USDT',
          baseCoinSymbol: 'BTC',
          quoteCoinSymbol: 'USDT',
          disabledAt: new Date('2023-01-01'),
        },
        {
          id: 'pair-2',
          name: 'ETH/USDT',
          baseCoinSymbol: 'ETH',
          quoteCoinSymbol: 'USDT',
          disabledAt: new Date('2023-01-02'),
        },
      ]);
      expect(prismaService.tradingGroup.findMany).toHaveBeenCalledWith({
        where: { state: 'DISABLED' },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });
    });
  });
});