import { Test, TestingModule } from '@nestjs/testing';
import { UserManagementService } from './user-management.service';
import { PrismaService } from '../../prisma/prisma.service';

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
    it('should return users with pending KYC status', async () => {
      const mockUsers = [
        {
          id: '1',
          email: 'user1@example.com',
          isVerified: 'PENDING',
          docSubmissionDate: new Date('2025-09-10T10:00:00Z'),
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          UserRoleMapping: [],
        },
        {
          id: '2',
          email: 'user2@example.com',
          isVerified: 'PENDING',
          docSubmissionDate: new Date('2025-09-15T10:00:00Z'),
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          UserRoleMapping: [],
        },
      ];

      const mockResult = {
        data: [
          {
            id: '1',
            email: 'user1@example.com',
            isVerified: 'PENDING',
            docSubmissionDate: new Date('2025-09-10T10:00:00Z'),
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
            roles: [],
            roleCount: 0,
            kycPendingDays: expect.any(Number),
          },
          {
            id: '2',
            email: 'user2@example.com',
            isVerified: 'PENDING',
            docSubmissionDate: new Date('2025-09-15T10:00:00Z'),
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
            roles: [],
            roleCount: 0,
            kycPendingDays: expect.any(Number),
          },
        ],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      };

      (prisma.users.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (prisma.users.count as jest.Mock).mockResolvedValue(2);

      const result = await service.getPendingKycUsers({ page: 1, limit: 10 });

      expect(result).toEqual(mockResult);
      expect(prisma.users.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
          isVerified: 'PENDING',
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
    });
  });
});
