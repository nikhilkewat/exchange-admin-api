import { Test, TestingModule } from '@nestjs/testing';
import { UserManagementController } from '../controllers/user-management.controller';
import { UserManagementService } from '../services/user-management.service';
import { UserActionResponseDto } from '../dto/user.dto';

describe('UserManagementController', () => {
  let controller: UserManagementController;
  let service: UserManagementService;

  const mockUserManagementService = {
    executeUserAction: jest.fn(),
    getAllRoles: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserManagementController],
      providers: [
        {
          provide: UserManagementService,
          useValue: mockUserManagementService,
        },
      ],
    }).compile();

    controller = module.get<UserManagementController>(UserManagementController);
    service = module.get<UserManagementService>(UserManagementService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('assignRoleToUser', () => {
    it('should call executeUserAction with assign_role action', async () => {
      const userId = 'test-user-id';
      const roleName = 'ADMIN';
      const expectedResult: UserActionResponseDto = {
        userId,
        action: 'assign_role',
        result: 'success',
        message: "Role 'ADMIN' assigned to user successfully",
        timestamp: new Date(),
      };

      (mockUserManagementService.executeUserAction as jest.Mock).mockResolvedValue(expectedResult);

      const result = await controller.assignRoleToUser(userId, roleName);

      expect(service.executeUserAction).toHaveBeenCalledWith({
        userId,
        action: 'assign_role',
        roleName,
      });
      expect(result).toEqual(expectedResult);
    });
  });

  describe('removeRoleFromUser', () => {
    it('should call executeUserAction with remove_role action', async () => {
      const userId = 'test-user-id';
      const roleName = 'ADMIN';
      const expectedResult: UserActionResponseDto = {
        userId,
        action: 'remove_role',
        result: 'success',
        message: "Role 'ADMIN' removed from user successfully",
        timestamp: new Date(),
      };

      (mockUserManagementService.executeUserAction as jest.Mock).mockResolvedValue(expectedResult);

      const result = await controller.removeRoleFromUser(userId, roleName);

      expect(service.executeUserAction).toHaveBeenCalledWith({
        userId,
        action: 'remove_role',
        roleName,
      });
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getAllRoles', () => {
    it('should return all available roles', async () => {
      const roles = [
        { id: '1', role: 'ADMIN' },
        { id: '2', role: 'USER' },
      ];

      (mockUserManagementService.getAllRoles as jest.Mock).mockResolvedValue(roles);

      const result = await controller.getAllRoles();

      expect(service.getAllRoles).toHaveBeenCalled();
      expect(result).toEqual(roles);
    });
  });
});