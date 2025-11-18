import { Test, TestingModule } from '@nestjs/testing';
import { CoinsController } from './coins.controller';
import { CoinsService } from '../services/coins.service';
import { CreateCoinDto, CoinDto } from '../dto/coins.dto';

describe('CoinsController', () => {
  let controller: CoinsController;
  let service: CoinsService;

  const mockCoinsService = {
    createCoin: jest.fn(),
    getAllCoins: jest.fn(),
    getCoinById: jest.fn(),
    updateCoin: jest.fn(),
    deleteCoin: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoinsController],
      providers: [
        {
          provide: CoinsService,
          useValue: mockCoinsService,
        },
      ],
    }).compile();

    controller = module.get<CoinsController>(CoinsController);
    service = module.get<CoinsService>(CoinsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createCoin', () => {
    it('should create a new coin', async () => {
      const createCoinDto: CreateCoinDto = {
        name: 'Bitcoin',
        symbol: 'BTC',
        priceUsd: '45000.00',
        isVisible: true,
      };

      const result: CoinDto = {
        id: '1',
        name: 'Bitcoin',
        symbol: 'BTC',
        priceUsd: '45000.00',
        isVisible: true,
        createdAt: new Date(),
      };

      mockCoinsService.createCoin.mockResolvedValue(result);

      expect(await controller.createCoin(createCoinDto)).toBe(result);
      expect(service.createCoin).toHaveBeenCalledWith(createCoinDto);
    });
  });

  describe('getAllCoins', () => {
    it('should return paginated coins', async () => {
      const result = {
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      };

      mockCoinsService.getAllCoins.mockResolvedValue(result);

      expect(await controller.getAllCoins(1, 10)).toBe(result);
      expect(service.getAllCoins).toHaveBeenCalledWith(1, 10, undefined);
    });
  });

  describe('getCoinById', () => {
    it('should return a coin by id', async () => {
      const result: CoinDto = {
        id: '1',
        name: 'Bitcoin',
        symbol: 'BTC',
        createdAt: new Date(),
      };

      mockCoinsService.getCoinById.mockResolvedValue(result);

      expect(await controller.getCoinById('1')).toBe(result);
      expect(service.getCoinById).toHaveBeenCalledWith('1');
    });
  });

  describe('updateCoin', () => {
    it('should update a coin', async () => {
      const updateCoinDto = {
        name: 'Updated Bitcoin',
      };

      const result: CoinDto = {
        id: '1',
        name: 'Updated Bitcoin',
        symbol: 'BTC',
        createdAt: new Date(),
      };

      mockCoinsService.updateCoin.mockResolvedValue(result);

      expect(await controller.updateCoin('1', updateCoinDto)).toBe(result);
      expect(service.updateCoin).toHaveBeenCalledWith('1', updateCoinDto);
    });
  });

  describe('deleteCoin', () => {
    it('should delete a coin', async () => {
      mockCoinsService.deleteCoin.mockResolvedValue(undefined);

      await controller.deleteCoin('1');
      expect(service.deleteCoin).toHaveBeenCalledWith('1');
    });
  });
});