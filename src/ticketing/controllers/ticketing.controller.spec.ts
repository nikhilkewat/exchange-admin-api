import { Test, TestingModule } from '@nestjs/testing';
import { TicketingController } from './ticketing.controller';
import { TicketingService } from '../services/ticketing.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';

describe('TicketingController', () => {
  let controller: TicketingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TicketingController],
      providers: [
        {
          provide: TicketingService,
          useValue: {
            getTicketQueue: jest.fn(),
            getTicketDetail: jest.fn(),
            getTicketMessages: jest.fn(),
            getUserContext: jest.fn(),
            getUserRecentActivities: jest.fn(),
            updateTicketStatus: jest.fn(),
            updateTicketPriority: jest.fn(),
            assignTicket: jest.fn(),
            addInternalNote: jest.fn(),
            updateTicketProperties: jest.fn(),
            createTicketWithAttachments: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: {},
        },
        {
          provide: Reflector,
          useValue: {},
        },
        {
          provide: AuthGuard,
          useValue: jest.fn().mockImplementation(() => {
            return { canActivate: jest.fn(() => true) };
          }),
        },
        {
          provide: RolesGuard,
          useValue: jest.fn().mockImplementation(() => {
            return { canActivate: jest.fn(() => true) };
          }),
        },
        {
          provide: PermissionsGuard,
          useValue: jest.fn().mockImplementation(() => {
            return { canActivate: jest.fn(() => true) };
          }),
        },
      ],
    }).compile();

    controller = module.get<TicketingController>(TicketingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have proper guards applied', () => {
    const guards = Reflect.getMetadata('__guards__', TicketingController);
    expect(guards).toContain(AuthGuard);
    expect(guards).toContain(RolesGuard);
    expect(guards).toContain(PermissionsGuard);
  });

  // Test that permissions are applied to key endpoints
  it('should have permissions metadata on getTicketQueue', () => {
    const permissions = Reflect.getMetadata('permissions', controller.getTicketQueue);
    expect(permissions).toEqual([{ page: 'ticketing', action: 'canview' }]);
  });

  it('should have permissions metadata on updateTicketStatus', () => {
    const permissions = Reflect.getMetadata('permissions', controller.updateTicketStatus);
    expect(permissions).toEqual([{ page: 'ticketing', action: 'canupdate' }]);
  });

  it('should have permissions metadata on createTicketWithAttachments', () => {
    const permissions = Reflect.getMetadata('permissions', controller.createTicketWithAttachments);
    expect(permissions).toEqual([{ page: 'ticketing', action: 'canadd' }]);
  });
});