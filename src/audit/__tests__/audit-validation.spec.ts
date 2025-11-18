import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('AuditService', () => {
  let service: AuditService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    auditLog: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAuditLogs', () => {
    it('should handle string parameters and convert them to numbers', async () => {
      // Mock the prisma service responses
      (prismaService.auditLog.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.auditLog.count as jest.Mock).mockResolvedValue(0);

      // Test with string parameters
      const result = await service.getAuditLogs('1' as any, '20' as any);

      // Verify that the prisma service was called with numeric values
      expect(prismaService.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 20, // Should be a number, not a string
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      });
    });

    it('should handle NaN values and use defaults', async () => {
      // Mock the prisma service responses
      (prismaService.auditLog.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.auditLog.count as jest.Mock).mockResolvedValue(0);

      // Test with NaN values
      const result = await service.getAuditLogs(NaN, NaN);

      // Verify that the prisma service was called with default values
      expect(prismaService.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 10, // Should use default limit
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });
    });

    it('should handle negative values and use minimums', async () => {
      // Mock the prisma service responses
      (prismaService.auditLog.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.auditLog.count as jest.Mock).mockResolvedValue(0);

      // Test with negative values
      const result = await service.getAuditLogs(-5, -10);

      // Verify that the prisma service was called with minimum values
      expect(prismaService.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 1, // Should use minimum limit
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 1,
        totalPages: 0,
      });
    });

    it('should cap limit at 100 for performance', async () => {
      // Mock the prisma service responses
      (prismaService.auditLog.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.auditLog.count as jest.Mock).mockResolvedValue(0);

      // Test with a large limit value
      const result = await service.getAuditLogs(1, 150);

      // Verify that the prisma service was called with capped limit
      expect(prismaService.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 100, // Should be capped at 100
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 100,
        totalPages: 0,
      });
    });
  });

  describe('getUserAuditLogs', () => {
    it('should handle string parameters and convert them to numbers', async () => {
      // Mock the prisma service responses
      (prismaService.auditLog.findMany as jest.Mock).mockResolvedValue([]);
      (prismaService.auditLog.count as jest.Mock).mockResolvedValue(0);

      // Test with string parameters
      const result = await service.getUserAuditLogs('user-id', '1' as any, '20' as any);

      // Verify that the prisma service was called with numeric values
      expect(prismaService.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 20, // Should be a number, not a string
        }),
      );

      expect(result).toEqual({
        data: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      });
    });
  });
});