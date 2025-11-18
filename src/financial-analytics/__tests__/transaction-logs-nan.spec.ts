import { Test, TestingModule } from '@nestjs/testing';
import { TransactionLogsNewService } from '../services/transaction-logs-new.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TransactionLogsNewService', () => {
  let service: TransactionLogsNewService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    transaction_logs: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionLogsNewService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<TransactionLogsNewService>(TransactionLogsNewService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getTransactionLogs', () => {
    it('should handle NaN values for minAmount and maxAmount', async () => {
      // Mock the prisma service responses
      (prismaService.transaction_logs.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.transaction_logs.count as jest.Mock).mockResolvedValue(0);

      // Test with NaN values
      const result = await service.getTransactionLogs({
        page: 1,
        limit: 20,
        minAmount: NaN,
        maxAmount: NaN,
      });

      // Verify that the prisma service was called with the correct where clause
      // (without amount filters since both minAmount and maxAmount are NaN)
      expect(prismaService.transaction_logs.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.not.objectContaining({
            amount: expect.anything(),
          }),
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 0,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      });
    });

    it('should handle valid minAmount and NaN maxAmount', async () => {
      // Mock the prisma service responses
      (prismaService.transaction_logs.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.transaction_logs.count as jest.Mock).mockResolvedValue(0);

      // Test with valid minAmount and NaN maxAmount
      const result = await service.getTransactionLogs({
        page: 1,
        limit: 20,
        minAmount: 100,
        maxAmount: NaN,
      });

      // Verify that the prisma service was called with the correct where clause
      // (only gte filter should be present since maxAmount is NaN)
      expect(prismaService.transaction_logs.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            amount: {
              gte: 100,
            },
          }),
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 0,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      });
    });

    it('should handle NaN minAmount and valid maxAmount', async () => {
      // Mock the prisma service responses
      (prismaService.transaction_logs.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.transaction_logs.count as jest.Mock).mockResolvedValue(0);

      // Test with NaN minAmount and valid maxAmount
      const result = await service.getTransactionLogs({
        page: 1,
        limit: 20,
        minAmount: NaN,
        maxAmount: 1000,
      });

      // Verify that the prisma service was called with the correct where clause
      // (only lte filter should be present since minAmount is NaN)
      expect(prismaService.transaction_logs.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            amount: {
              lte: 1000,
            },
          }),
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 0,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      });
    });
  });
});