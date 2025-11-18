import { Test, TestingModule } from '@nestjs/testing';
import { TransactionLogsNewService } from './transaction-logs-new.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TransactionLogsNewService', () => {
  let service: TransactionLogsNewService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionLogsNewService,
        {
          provide: PrismaService,
          useValue: {
            transaction_logs: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TransactionLogsNewService>(TransactionLogsNewService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});