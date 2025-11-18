import { Test, TestingModule } from '@nestjs/testing';
import { TierController } from '../controllers/tier.controller';
import { TierService } from '../services/tier.service';

describe('TierController', () => {
  let controller: TierController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TierController],
      providers: [
        {
          provide: TierService,
          useValue: {
            createTier: jest.fn(),
            getAllTiers: jest.fn(),
            getTierById: jest.fn(),
            updateTier: jest.fn(),
            deleteTier: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TierController>(TierController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});