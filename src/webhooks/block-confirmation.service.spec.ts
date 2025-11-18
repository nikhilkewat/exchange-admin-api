import { Test, TestingModule } from '@nestjs/testing';
import { BlockConfirmationService } from './block-confirmation.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';

describe('BlockConfirmationService', () => {
  let service: BlockConfirmationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BlockConfirmationService,
        {
          provide: PrismaService,
          useValue: {
            fireblock_webhooks: {
              findMany: jest.fn(),
              update: jest.fn(),
            },
            coins: {
              findFirst: jest.fn(),
            },
          },
        },
        {
          provide: HttpService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'ETHERSCAN_API_KEY') return 'test-etherscan-key';
              if (key === 'FIREBLOCKS_API_KEY') return 'test-fireblocks-key';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<BlockConfirmationService>(BlockConfirmationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isEthereumBasedChain', () => {
    it('should return true for Ethereum-based chains', () => {
      expect(service['isEthereumBasedChain']('Ethereum')).toBe(true);
      expect(service['isEthereumBasedChain']('Polygon')).toBe(true);
      expect(service['isEthereumBasedChain']('Binance Smart Chain')).toBe(true);
    });

    it('should return false for non-Ethereum-based chains', () => {
      expect(service['isEthereumBasedChain']('Bitcoin')).toBe(false);
      expect(service['isEthereumBasedChain']('Solana')).toBe(false);
    });
  });
});