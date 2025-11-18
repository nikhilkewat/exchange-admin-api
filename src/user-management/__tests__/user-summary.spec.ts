import { Test, TestingModule } from '@nestjs/testing';
import { UserManagementService } from '../services/user-management.service';
import { PrismaService } from '../../prisma/prisma.service';
import { LegacyAuditService as AuditService } from '../services/audit.service';
import { ConfigService } from '@nestjs/config';
import { UserPaginationDto, UserFilterDto } from '../dto/user.dto';

describe('UserManagementService', () => {
  let service: UserManagementService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    users: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
    user_settings: {
      findFirst: jest.fn(),
    },
    userRoleMapping: {
      findMany: jest.fn(),
    },
    roles: {
      findMany: jest.fn(),
    },
  };

  const mockAuditService = {
    logAction: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserManagementService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: AuditService, useValue: mockAuditService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<UserManagementService>(UserManagementService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllUsers with summary', () => {
    it('should return users with summary statistics', async () => {
      // Mock user data
      const mockUsers = [
        {
          id: 'user-1',
          email: 'user1@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
          country: 'USA',
          city: 'New York',
          isBlocked: false,
          isDisabledAccount: false,
          isVerified: 'APPROVED',
          createdAt: new Date('2025-01-15T10:30:00.000Z'),
          updatedAt: new Date('2025-01-16T15:45:00.000Z'),
          docSubmissionDate: new Date('2025-01-15T10:30:00.000Z'),
          user_settings: null,
          UserRoleMapping: [],
        },
      ];

      // Mock counts for summary
      (prismaService.users.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (prismaService.users.count as jest.Mock)
        .mockResolvedValueOnce(150) // total users matching filters
        .mockResolvedValueOnce(150) // total users
        .mockResolvedValueOnce(25)  // new users 24h
        .mockResolvedValueOnce(12)  // pending kyc
        .mockResolvedValueOnce(5)   // banned users
        .mockResolvedValueOnce(8);  // form pending

      const paginationDto: UserPaginationDto = { page: 1, limit: 10 };
      const filterDto: UserFilterDto = {};

      const result = await service.getAllUsers(paginationDto, filterDto);

      expect(result).toEqual({
        data: expect.any(Array),
        total: 150,
        page: 1,
        limit: 10,
        totalPages: 15,
        hasNext: true,
        hasPrev: false,
        summary: {
          totalUsers: 150,
          newUsers24h: 25,
          pendingKyc: 12,
          bannedUsers: 5,
          formPending: 8,
        },
      });

      // Verify that all count queries were called
      expect(prismaService.users.count).toHaveBeenCalledTimes(5);
    });

    it('should handle limit=0 (get all users) with summary', async () => {
      // Mock user data
      const mockUsers = [
        {
          id: 'user-1',
          email: 'user1@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
          country: 'USA',
          city: 'New York',
          isBlocked: false,
          isDisabledAccount: false,
          isVerified: 'APPROVED',
          createdAt: new Date('2025-01-15T10:30:00.000Z'),
          updatedAt: new Date('2025-01-16T15:45:00.000Z'),
          docSubmissionDate: new Date('2025-01-15T10:30:00.000Z'),
          user_settings: null,
          UserRoleMapping: [],
        },
      ];

      // Mock counts for summary
      (prismaService.users.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (prismaService.users.count as jest.Mock)
        .mockResolvedValueOnce(150) // total users matching filters
        .mockResolvedValueOnce(150) // total users
        .mockResolvedValueOnce(25)  // new users 24h
        .mockResolvedValueOnce(12)  // pending kyc
        .mockResolvedValueOnce(5)   // banned users
        .mockResolvedValueOnce(8);  // form pending

      const paginationDto: UserPaginationDto = { page: 1, limit: 0 };
      const filterDto: UserFilterDto = {};

      const result = await service.getAllUsers(paginationDto, filterDto);

      expect(result).toEqual({
        data: expect.any(Array),
        total: 150,
        page: 1,
        limit: 150,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
        summary: {
          totalUsers: 150,
          newUsers24h: 25,
          pendingKyc: 12,
          bannedUsers: 5,
          formPending: 8,
        },
      });
    });
  });
});