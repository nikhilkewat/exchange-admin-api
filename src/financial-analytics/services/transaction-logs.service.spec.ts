import { Test, TestingModule } from '@nestjs/testing';
import { TransactionLogsService } from './transaction-logs.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TransactionLogsService', () => {
  let service: TransactionLogsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionLogsService,
        {
          provide: PrismaService,
          useValue: {
            deposits: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
            withdraws: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TransactionLogsService>(TransactionLogsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDepositLogs', () => {
    it('should return paginated deposit logs', async () => {
      const mockDeposits = [
        {
          id: '1',
          createdAt: new Date(),
          userId: 'user1',
          amount: 1.5,
          address: 'test-address',
          txnhash: 'test-hash',
          state: 'CONFIRMED',
          Coins: { symbol: 'BTC' },
          Users: { id: 'user1', email: 'user1@example.com' },
        },
      ];
      const mockCount = 1;

      jest.spyOn(service['prisma'].deposits, 'findMany').mockResolvedValue(mockDeposits);
      jest.spyOn(service['prisma'].deposits, 'count').mockResolvedValue(mockCount);

      const result = await service.getDepositLogs({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
    });
  });

  describe('getWithdrawalLogs', () => {
    it('should return paginated withdrawal logs', async () => {
      const mockWithdrawals = [
        {
          id: '1',
          createdAt: new Date(),
          userId: 'user1',
          amount: 1.5,
          sourceAddress: 'source-address',
          destinationAddress: 'dest-address',
          transactionHash: 'test-hash',
          state: 'CONFIRMED',
          Coins: { symbol: 'BTC' },
          Users: { id: 'user1', email: 'user1@example.com' },
        },
      ];
      const mockCount = 1;

      jest.spyOn(service['prisma'].withdraws, 'findMany').mockResolvedValue(mockWithdrawals);
      jest.spyOn(service['prisma'].withdraws, 'count').mockResolvedValue(mockCount);

      const result = await service.getWithdrawalLogs({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
    });
  });
});