import { Test, TestingModule } from '@nestjs/testing';
import { UserManagementService } from '../services/user-management.service';
import { PrismaService } from '../../prisma/prisma.service';
import { LegacyAuditService as AuditService } from '../services/audit.service';
import { ConfigService } from '@nestjs/config';
import { UserActionDto } from '../dto/user.dto';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';

describe('UserManagementService', () => {
  let service: UserManagementService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    users: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    user_settings: {
      findFirst: jest.fn(),
      upsert: jest.fn(),
    },
    roles: {
      findFirst: jest.fn(),
    },
    userRoleMapping: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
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

  describe('executeUserAction', () => {
    const baseActionDto: UserActionDto = {
      userId: 'test-user-id',
      action: 'assign_role',
      roleName: 'ADMIN',
    };

    it('should assign a role to a user successfully', async () => {
      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isBlocked: false,
        isDisabledAccount: false,
      });

      // Mock role exists
      (prismaService.roles.findFirst as jest.Mock).mockResolvedValue({
        id: 'role-id',
        role: 'ADMIN',
        deletedAt: null,
      });

      // Mock user does not already have the role
      (prismaService.userRoleMapping.findFirst as jest.Mock).mockResolvedValue(null);

      // Mock successful role assignment
      (prismaService.userRoleMapping.create as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(baseActionDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'assign_role',
        result: 'success',
        message: "Role 'ADMIN' assigned to user successfully",
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'assign_role',
        expect.objectContaining({
          actionType: 'assign_role',
          actionDescription: 'Assigned role to user',
          roleName: 'ADMIN',
          roleId: 'role-id',
        })
      );
    });

    it('should throw NotFoundException if user does not exist', async () => {
      // Mock user does not exist
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(service.executeUserAction(baseActionDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if role does not exist', async () => {
      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isBlocked: false,
        isDisabledAccount: false,
      });

      // Mock role does not exist
      (prismaService.roles.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(service.executeUserAction(baseActionDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if user already has the role', async () => {
      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isBlocked: false,
        isDisabledAccount: false,
      });

      // Mock role exists
      (prismaService.roles.findFirst as jest.Mock).mockResolvedValue({
        id: 'role-id',
        role: 'ADMIN',
        deletedAt: null,
      });

      // Mock user already has the role
      (prismaService.userRoleMapping.findFirst as jest.Mock).mockResolvedValue({
        id: 'mapping-id',
        userId: 'test-user-id',
        roleId: 'role-id',
        deletedAt: null,
      });

      await expect(service.executeUserAction(baseActionDto)).rejects.toThrow(ConflictException);
    });

    it('should remove a role from a user successfully', async () => {
      const removeRoleDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'remove_role',
        roleName: 'ADMIN',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isBlocked: false,
        isDisabledAccount: false,
      });

      // Mock role exists
      (prismaService.roles.findFirst as jest.Mock).mockResolvedValue({
        id: 'role-id',
        role: 'ADMIN',
        deletedAt: null,
      });

      // Mock user has the role
      (prismaService.userRoleMapping.findFirst as jest.Mock).mockResolvedValue({
        id: 'mapping-id',
        userId: 'test-user-id',
        roleId: 'role-id',
        deletedAt: null,
      });

      // Mock successful role removal
      (prismaService.userRoleMapping.update as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(removeRoleDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'remove_role',
        result: 'success',
        message: "Role 'ADMIN' removed from user successfully",
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'remove_role',
        expect.objectContaining({
          actionType: 'remove_role',
          actionDescription: 'Removed role from user',
          roleName: 'ADMIN',
          roleId: 'role-id',
        })
      );
    });

    it('should suspend a user account successfully', async () => {
      const suspendActionDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'suspend_account',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isBlocked: false,
        isDisabledAccount: false,
      });

      // Mock user settings
      (prismaService.user_settings.findFirst as jest.Mock).mockResolvedValue({
        issuspended: false,
      });

      // Mock successful suspension
      (prismaService.users.update as jest.Mock).mockResolvedValue({});
      (prismaService.user_settings.upsert as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(suspendActionDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'suspend_account',
        result: 'success',
        message: 'Account suspended successfully',
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'suspend_account',
        expect.objectContaining({
          actionType: 'suspend_account',
          actionDescription: 'Suspended user account',
        })
      );
    });

    it('should ban a user account successfully', async () => {
      const banActionDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'ban_account',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isDisabledAccount: false,
      });

      // Mock user settings
      (prismaService.user_settings.findFirst as jest.Mock).mockResolvedValue({
        isbanned: false,
      });

      // Mock successful ban
      (prismaService.users.update as jest.Mock).mockResolvedValue({});
      (prismaService.user_settings.upsert as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(banActionDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'ban_account',
        result: 'success',
        message: 'Account banned successfully',
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'ban_account',
        expect.objectContaining({
          actionType: 'ban_account',
          actionDescription: 'Banned user account',
        })
      );
    });

    it('should freeze user withdrawals successfully', async () => {
      const freezeActionDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'freeze_withdrawals',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
      });

      // Mock user settings
      (prismaService.user_settings.findFirst as jest.Mock).mockResolvedValue({
        iswithdrawlfreezed: false,
      });

      // Mock successful freeze
      (prismaService.user_settings.upsert as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(freezeActionDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'freeze_withdrawals',
        result: 'success',
        message: 'Withdrawals frozen successfully',
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'freeze_withdrawals',
        expect.objectContaining({
          actionType: 'freeze_withdrawals',
          actionDescription: 'Froze user withdrawals',
        })
      );
    });

    it('should reset user 2FA successfully', async () => {
      const reset2faDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'reset_2fa',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
      });

      // Mock 2FA types
      (prismaService.two_factor_auth_types.findFirst as jest.Mock).mockResolvedValue({
        id: 'auth-type-id',
      });

      // Mock user 2FA
      (prismaService.user_two_factor_authentication.findMany as jest.Mock).mockResolvedValue([
        { id: 'auth-id-1' },
        { id: 'auth-id-2' }
      ]);

      // Mock successful 2FA reset
      (prismaService.user_settings.upsert as jest.Mock).mockResolvedValue({});
      (prismaService.user_two_factor_authentication.updateMany as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(reset2faDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'reset_2fa',
        result: 'success',
        message: '2FA reset successfully',
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'reset_2fa',
        expect.objectContaining({
          actionType: 'reset_2fa',
          actionDescription: 'Reset user 2FA',
        })
      );
    });

    it('should trigger password reset successfully', async () => {
      const passwordResetDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'trigger_password_reset',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
      });

      const result = await service.executeUserAction(passwordResetDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'trigger_password_reset',
        result: 'success',
        message: 'Password reset triggered successfully',
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'trigger_password_reset',
        expect.objectContaining({
          actionType: 'trigger_password_reset',
          actionDescription: 'Triggered password reset',
        })
      );
    });

    it('should edit user fee tier successfully', async () => {
      const editFeeTierDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'edit_fee_tier',
        feeTier: 'VIP',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
      });

      // Mock user settings
      (prismaService.user_settings.findFirst as jest.Mock).mockResolvedValue({
        userfeetier: 'STANDARD',
      });

      // Mock successful fee tier update
      (prismaService.user_settings.upsert as jest.Mock).mockResolvedValue({});

      const result = await service.executeUserAction(editFeeTierDto);

      expect(result).toEqual({
        userId: 'test-user-id',
        action: 'edit_fee_tier',
        result: 'success',
        message: 'Fee tier updated to VIP successfully',
        timestamp: expect.any(Date),
      });
      
      // Verify audit log was called with proper details
      expect(mockAuditService.logAction).toHaveBeenCalledWith(
        'test-user-id',
        'edit_fee_tier',
        expect.objectContaining({
          actionType: 'edit_fee_tier',
          actionDescription: 'Updated user fee tier',
          previousFeeTier: 'STANDARD',
          newFeeTier: 'VIP',
        })
      );
    });

    it('should throw NotFoundException if trying to remove a role the user does not have', async () => {
      const removeRoleDto: UserActionDto = {
        userId: 'test-user-id',
        action: 'remove_role',
        roleName: 'ADMIN',
      };

      // Mock user exists
      (prismaService.users.findFirst as jest.Mock).mockResolvedValue({
        id: 'test-user-id',
        deletedAt: null,
        isBlocked: false,
        isDisabledAccount: false,
      });

      // Mock role exists
      (prismaService.roles.findFirst as jest.Mock).mockResolvedValue({
        id: 'role-id',
        role: 'ADMIN',
        deletedAt: null,
      });

      // Mock user does not have the role
      (prismaService.userRoleMapping.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(service.executeUserAction(removeRoleDto)).rejects.toThrow(NotFoundException);
    });
  });
});