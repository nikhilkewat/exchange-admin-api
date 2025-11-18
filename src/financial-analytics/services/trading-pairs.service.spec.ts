import { Test, TestingModule } from '@nestjs/testing';
import { TradingPairsService } from './trading-pairs.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('TradingPairsService', () => {
  let service: TradingPairsService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TradingPairsService,
        {
          provide: PrismaService,
          useValue: {
            tradingGroup: {
              findUnique: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TradingPairsService>(TradingPairsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('enableMaintenanceMode', () => {
    it('should enable maintenance mode by setting state to DISABLED', async () => {
      const tradingPairId = 'test-id';
      const mockExistingPair = { id: tradingPairId };
      const mockUpdatedPair = {
        id: tradingPairId,
        state: 'DISABLED',
        Coins_TradingGroup_baseCoinIdToCoins: {},
        Coins_TradingGroup_quoteCoinIdToCoins: {},
      };
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(mockExistingPair);
      (prismaService.tradingGroup.update as jest.Mock).mockResolvedValue(mockUpdatedPair);
      
      const result = await service.enableMaintenanceMode(tradingPairId);
      
      expect(result.state).toBe('DISABLED');
      expect(prismaService.tradingGroup.findUnique).toHaveBeenCalledWith({
        where: { id: tradingPairId },
      });
      expect(prismaService.tradingGroup.update).toHaveBeenCalledWith({
        where: { id: tradingPairId },
        data: { state: 'DISABLED' },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });
    });

    it('should throw NotFoundException when trading pair is not found', async () => {
      const tradingPairId = 'non-existent-id';
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(null);
      
      await expect(service.enableMaintenanceMode(tradingPairId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('disableMaintenanceMode', () => {
    it('should disable maintenance mode by setting state to ENABLED', async () => {
      const tradingPairId = 'test-id';
      const mockExistingPair = { id: tradingPairId };
      const mockUpdatedPair = {
        id: tradingPairId,
        state: 'ENABLED',
        Coins_TradingGroup_baseCoinIdToCoins: {},
        Coins_TradingGroup_quoteCoinIdToCoins: {},
      };
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(mockExistingPair);
      (prismaService.tradingGroup.update as jest.Mock).mockResolvedValue(mockUpdatedPair);
      
      const result = await service.disableMaintenanceMode(tradingPairId);
      
      expect(result.state).toBe('ENABLED');
      expect(prismaService.tradingGroup.findUnique).toHaveBeenCalledWith({
        where: { id: tradingPairId },
      });
      expect(prismaService.tradingGroup.update).toHaveBeenCalledWith({
        where: { id: tradingPairId },
        data: { state: 'ENABLED' },
        include: {
          Coins_TradingGroup_baseCoinIdToCoins: true,
          Coins_TradingGroup_quoteCoinIdToCoins: true,
        },
      });
    });

    it('should throw NotFoundException when trading pair is not found', async () => {
      const tradingPairId = 'non-existent-id';
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(null);
      
      await expect(service.disableMaintenanceMode(tradingPairId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('isMaintenanceMode', () => {
    it('should return true when trading pair is in DISABLED state', async () => {
      const tradingPairId = 'test-id';
      const mockTradingPair = { state: 'DISABLED' };
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(mockTradingPair);
      
      const result = await service.isMaintenanceMode(tradingPairId);
      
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
      
      const result = await service.isMaintenanceMode(tradingPairId);
      
      expect(result).toBe(false);
    });

    it('should throw NotFoundException when trading pair is not found', async () => {
      const tradingPairId = 'non-existent-id';
      
      (prismaService.tradingGroup.findUnique as jest.Mock).mockResolvedValue(null);
      
      await expect(service.isMaintenanceMode(tradingPairId)).rejects.toThrow(NotFoundException);
    });
  });
});