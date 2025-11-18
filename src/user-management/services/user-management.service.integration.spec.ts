import { Test, TestingModule } from '@nestjs/testing';
import { UserManagementService } from './user-management.service';
import { PrismaService } from '../../prisma/prisma.service';
import { Process } from '@prisma/client';

describe('UserManagementService', () => {
  let service: UserManagementService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserManagementService,
        {
          provide: PrismaService,
          useValue: {
            users: {
              findMany: jest.fn(),
              count: jest.fn(),
              findFirst: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<UserManagementService>(UserManagementService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPendingKycUsers', () => {
    it('should return users with pending KYC status and calculate days correctly', async () => {
      // Set up a fixed date for testing
      const now = new Date('2025-09-19T12:00:00Z');
      const submissionDate = new Date('2025-09-10T12:00:00Z');

      // Mock the current date
      jest.useFakeTimers();
      jest.setSystemTime(now);

      const mockUsers = [
        {
          id: '1',
          email: 'user1@example.com',
          isVerified: Process.PENDING,
          docSubmissionDate: submissionDate,
          createdAt: new Date('2025-09-01T12:00:00Z'),
          updatedAt: new Date('2025-09-10T12:00:00Z'),
          deletedAt: null,
          firstName: 'John',
          lastName: 'Doe',
          UserRoleMapping: [],
        },
      ];

      (prisma.users.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (prisma.users.count as jest.Mock).mockResolvedValue(1);

      const result = await service.getPendingKycUsers({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toEqual({
        id: '1',
        email: 'user1@example.com',
        isVerified: Process.PENDING,
        docSubmissionDate: submissionDate,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
        firstName: 'John',
        lastName: 'Doe',
        roles: [],
        roleCount: 0,
        kycPendingDays: 9, // 9 days between 2025-09-10 and 2025-09-19
        isBlocked: false,
        isDisabledAccount: false,
      });

      expect(prisma.users.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
          isVerified: Process.PENDING,
        },
        include: {
          UserRoleMapping: {
            where: { deletedAt: null },
            include: {
              Roles: {
                select: {
                  role: true,
                },
              },
            },
          },
        },
        orderBy: { docSubmissionDate: 'asc' },
        skip: 0,
        take: 10,
      });

      // Restore real timers
      jest.useRealTimers();
    });

    it('should handle limit=0 correctly', async () => {
      const mockUsers = [
        {
          id: '1',
          email: 'user1@example.com',
          isVerified: Process.PENDING,
          docSubmissionDate: new Date('2025-09-10T12:00:00Z'),
          createdAt: new Date('2025-09-01T12:00:00Z'),
          updatedAt: new Date('2025-09-10T12:00:00Z'),
          deletedAt: null,
          UserRoleMapping: [],
        },
        {
          id: '2',
          email: 'user2@example.com',
          isVerified: Process.PENDING,
          docSubmissionDate: new Date('2025-09-15T12:00:00Z'),
          createdAt: new Date('2025-09-05T12:00:00Z'),
          updatedAt: new Date('2025-09-15T12:00:00Z'),
          deletedAt: null,
          UserRoleMapping: [],
        },
      ];

      (prisma.users.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (prisma.users.count as jest.Mock).mockResolvedValue(2);

      const result = await service.getPendingKycUsers({ limit: 0 });

      expect(result).toEqual({
        data: expect.any(Array),
        total: 2,
        page: 1,
        limit: 2,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      });

      expect(result.data).toHaveLength(2);
    });
  });
});
