import { Test, TestingModule } from '@nestjs/testing';
import { CoinsService } from './coins.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCoinDto } from '../dto/coins.dto';

describe('CoinsService', () => {
  let service: CoinsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    coins: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoinsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<CoinsService>(CoinsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCoin', () => {
    it('should create a new coin', async () => {
      const createCoinDto: CreateCoinDto = {
        name: 'Bitcoin',
        symbol: 'BTC',
        priceUsd: '45000.00',
        isVisible: true,
        precision: 8,
      };

      const createdCoin = {
        id: '1',
        ...createCoinDto,
        createdAt: new Date(),
        updatedAt: null,
        deletedAt: null,
        percentChange24h: null,
        percentChange1h: null,
        percentChange7d: null,
        priceBtc: null,
        volume24: null,
        marketCapUsd: null,
        rank: null,
        blockchainKey: null,
        chain: null,
        contractAddress: null,
        depositFee: null,
        minDepositAmount: null,
        minWithdrawAmount: null,
        withdrawFee: null,
      };

      mockPrismaService.coins.findFirst.mockResolvedValue(null);
      mockPrismaService.coins.create.mockResolvedValue(createdCoin);

      const result = await service.createCoin(createCoinDto);

      expect(result).toEqual({
        id: '1',
        name: 'Bitcoin',
        symbol: 'BTC',
        priceUsd: '45000.00',
        isVisible: true,
        precision: 8,
        createdAt: expect.any(Date),
        updatedAt: null,
        deletedAt: null,
        percentChange24h: null,
        percentChange1h: null,
        percentChange7d: null,
        priceBtc: null,
        volume24: null,
        marketCapUsd: null,
        rank: null,
        blockchainKey: null,
        chain: null,
        contractAddress: null,
        depositFee: null,
        minDepositAmount: null,
        minWithdrawAmount: null,
        withdrawFee: null,
      });

      expect(prisma.coins.findFirst).toHaveBeenCalledWith({
        where: {
          symbol: 'BTC',
          deletedAt: null,
        },
      });
      expect(prisma.coins.create).toHaveBeenCalledWith({
        data: {
          name: 'Bitcoin',
          symbol: 'BTC',
          priceUsd: '45000.00',
          isVisible: true,
          precision: 8,
        },
      });
    });
  });

  describe('getAllCoins', () => {
    it('should return paginated coins', async () => {
      const coins = [
        {
          id: '1',
          name: 'Bitcoin',
          symbol: 'BTC',
          createdAt: new Date(),
          updatedAt: null,
          deletedAt: null,
        },
      ];

      mockPrismaService.coins.findMany.mockResolvedValue(coins);
      mockPrismaService.coins.count.mockResolvedValue(1);

      const result = await service.getAllCoins(1, 10);

      expect(result).toEqual({
        data: [
          {
            id: '1',
            name: 'Bitcoin',
            symbol: 'BTC',
            createdAt: expect.any(Date),
            updatedAt: null,
            deletedAt: null,
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should return all coins when limit is 0', async () => {
      const coins = [
        {
          id: '1',
          name: 'Bitcoin',
          symbol: 'BTC',
          createdAt: new Date(),
          updatedAt: null,
          deletedAt: null,
        },
        {
          id: '2',
          name: 'Ethereum',
          symbol: 'ETH',
          createdAt: new Date(),
          updatedAt: null,
          deletedAt: null,
        },
      ];

      mockPrismaService.coins.findMany.mockResolvedValue(coins);
      mockPrismaService.coins.count.mockResolvedValue(2);

      const result = await service.getAllCoins(1, 0);

      expect(result).toEqual({
        data: [
          {
            id: '1',
            name: 'Bitcoin',
            symbol: 'BTC',
            createdAt: expect.any(Date),
            updatedAt: null,
            deletedAt: null,
          },
          {
            id: '2',
            name: 'Ethereum',
            symbol: 'ETH',
            createdAt: expect.any(Date),
            updatedAt: null,
            deletedAt: null,
          },
        ],
        total: 2,
        page: 1,
        limit: 2,
        totalPages: 1,
      });
      
      // Verify that findMany was called without skip and take parameters
      expect(mockPrismaService.coins.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('getCoinById', () => {
    it('should return a coin by id', async () => {
      const coin = {
        id: '1',
        name: 'Bitcoin',
        symbol: 'BTC',
        createdAt: new Date(),
        updatedAt: null,
        deletedAt: null,
      };

      mockPrismaService.coins.findUnique.mockResolvedValue(coin);

      const result = await service.getCoinById('1');

      expect(result).toEqual({
        id: '1',
        name: 'Bitcoin',
        symbol: 'BTC',
        createdAt: expect.any(Date),
        updatedAt: null,
        deletedAt: null,
      });
    });

    it('should throw NotFoundException if coin not found', async () => {
      mockPrismaService.coins.findUnique.mockResolvedValue(null);

      await expect(service.getCoinById('1')).rejects.toThrow('Coin with ID 1 not found');
    });
  });
});