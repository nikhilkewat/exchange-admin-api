import { Test, TestingModule } from '@nestjs/testing';
import { TierService } from './tier.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TierService', () => {
  let service: TierService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TierService,
        {
          provide: PrismaService,
          useValue: {
            tier: {
              create: jest.fn(),
              findMany: jest.fn(),
              count: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TierService>(TierService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});