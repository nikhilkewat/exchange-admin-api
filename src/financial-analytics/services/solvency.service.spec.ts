import { Test, TestingModule } from '@nestjs/testing';
import { SolvencyService } from './solvency.service';
import { PrismaService } from '../../prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { of } from 'rxjs';

describe('SolvencyService', () => {
  let service: SolvencyService;
  let httpService: HttpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SolvencyService,
        {
          provide: PrismaService,
          useValue: {
            deposits: {
              groupBy: jest.fn(),
            },
            withdraws: {
              groupBy: jest.fn(),
            },
            coins: {
              findMany: jest.fn(),
            },
          },
        },
        {
          provide: HttpService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<SolvencyService>(SolvencyService);
    httpService = module.get<HttpService>(HttpService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSolvency', () => {
    it('should return solvency data', async () => {
      // Mock the private methods
      jest.spyOn(service as any, 'getLiabilitiesByAsset').mockResolvedValue(new Map());
      jest.spyOn(service as any, 'getAssetsFromFireblocks').mockResolvedValue(new Map());
      
      // Mock the calculateSolvency method
      const mockSolvencyData = {
        totalLiabilitiesUsd: '0.00',
        totalAssetsUsd: '0.00',
        solvencyRatio: '0.00',
        differenceUsd: '0.00',
        byAsset: [],
      };
      
      jest.spyOn(service as any, 'calculateSolvency').mockResolvedValue(mockSolvencyData);

      const result = await service.getSolvency();

      expect(result).toEqual(mockSolvencyData);
    });
  });

  describe('getCoinPricesFromCoinGecko', () => {
    it('should fetch prices from CoinGecko API', async () => {
      const mockResponse = {
        data: {
          bitcoin: { usd: 50000 },
          ethereum: { usd: 3000 },
        },
      };

      jest.spyOn(httpService, 'get').mockReturnValue(of(mockResponse as any));

      const result = await service.getCoinPricesFromCoinGecko(['BTC', 'ETH']);

      expect(result).toBeInstanceOf(Map);
      expect(result.get('BTC')).toBe(50000);
      expect(result.get('ETH')).toBe(3000);
    });

    it('should handle empty coin IDs array', async () => {
      const result = await service.getCoinPricesFromCoinGecko([]);

      expect(result).toBeInstanceOf(Map);
      expect(result.size).toBe(0);
    });

    it('should handle API errors gracefully', async () => {
      jest.spyOn(httpService, 'get').mockImplementation(() => {
        throw new Error('API Error');
      });

      const result = await service.getCoinPricesFromCoinGecko(['BTC']);

      expect(result).toBeInstanceOf(Map);
      expect(result.size).toBe(0);
    });
  });

  describe('mapToCoinGeckoId', () => {
    it('should map internal coin IDs to CoinGecko IDs', () => {
      // Access private method through casting
      const mapToCoinGeckoId = (service as any).mapToCoinGeckoId.bind(service);

      expect(mapToCoinGeckoId('BTC')).toBe('bitcoin');
      expect(mapToCoinGeckoId('ETH')).toBe('ethereum');
      expect(mapToCoinGeckoId('USDT')).toBe('tether');
      expect(mapToCoinGeckoId('unknown')).toBeUndefined();
    });
  });

  describe('mapFromCoinGeckoId', () => {
    it('should map CoinGecko IDs to internal coin IDs', () => {
      // Access private method through casting
      const mapFromCoinGeckoId = (service as any).mapFromCoinGeckoId.bind(service);

      expect(mapFromCoinGeckoId('bitcoin')).toBe('BTC');
      expect(mapFromCoinGeckoId('ethereum')).toBe('ETH');
      expect(mapFromCoinGeckoId('tether')).toBe('USDT');
      expect(mapFromCoinGeckoId('unknown')).toBe('unknown');
    });
  });
});