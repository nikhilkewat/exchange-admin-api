import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from '../services/dashboard.service';

describe('DashboardController', () => {
  let controller: DashboardController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        {
          provide: DashboardService,
          useValue: {
            getAdminDashboardMetrics: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAdminDashboardMetrics', () => {
    it('should call service to get dashboard metrics', async () => {
      const mockMetrics = {
        totalPendingKyc: 125,
        totalUsers: 15000,
        ordersLast24h: 28500,
        ordersLast24hByType: {
          buy: 15200,
          sell: 13300,
        },
        depositsLast24hUsd: '15,750,000.00',
        withdrawalsLast24hUsd: '12,500,000.00',
        feeRevenueLast24hUsd: '250,000.00',
        userGrowthLast24h: 1250,
        tradingVolumeLast24hUsd: '45,680,000.00',
        tradingVolumeByCurrency: [
          { currency: 'BTC', volume: '12,500,000.00' },
          { currency: 'ETH', volume: '8,750,000.00' },
          { currency: 'USDT', volume: '24,430,000.00' },
        ],
        depositWithdrawalComparison: {
          deposits: '15,750,000.00',
          withdrawals: '12,500,000.00',
          netFlow: '3,250,000.00',
        },
        depositWithdrawalTrends: [
          { date: '2025-01-10', deposits: '2,500,000.00', withdrawals: '1,800,000.00' },
          { date: '2025-01-11', deposits: '3,200,000.00', withdrawals: '2,100,000.00' },
          { date: '2025-01-12', deposits: '1,800,000.00', withdrawals: '3,200,000.00' },
          { date: '2025-01-13', deposits: '4,100,000.00', withdrawals: '2,500,000.00' },
          { date: '2025-01-14', deposits: '3,150,000.00', withdrawals: '1,900,000.00' },
        ],
      };

      jest.spyOn(controller['dashboardService'], 'getAdminDashboardMetrics').mockResolvedValue(mockMetrics);

      const result = await controller.getAdminDashboardMetrics();

      expect(result).toEqual(mockMetrics);
      expect(controller['dashboardService'].getAdminDashboardMetrics).toHaveBeenCalled();
    });
  });
});