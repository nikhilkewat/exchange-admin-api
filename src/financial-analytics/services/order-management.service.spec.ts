import { Test, TestingModule } from '@nestjs/testing';
import { OrderManagementService } from './order-management.service';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';

describe('OrderManagementService', () => {
  let service: OrderManagementService;
  let ordersPrisma: OrdersPrismaService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderManagementService,
        {
          provide: PrismaService,
          useValue: {
            users: {
              findMany: jest.fn(),
              findFirst: jest.fn(),
            },
          },
        },
        {
          provide: OrdersPrismaService,
          useValue: {
            orders: {
              findMany: jest.fn(),
              count: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<OrderManagementService>(OrderManagementService);
    ordersPrisma = module.get<OrdersPrismaService>(OrdersPrismaService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getUserOrderDetails', () => {
    it('should filter orders by orderId when provided', async () => {
      const mockOrders = [
        {
          id: 'test-order-id',
          user_id: 'test-user-id',
          market: 'BTC/USDT',
          order_type: 'LIMIT',
          status: 'PENDING',
          size: '1.5',
          price: '42000.00',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      const mockUsers = [
        {
          id: 'test-user-id',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
        },
      ];

      (ordersPrisma.orders.findMany as jest.Mock).mockResolvedValue(mockOrders);
      (ordersPrisma.orders.count as jest.Mock).mockResolvedValue(1);
      (prisma.users.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const result = await service.getUserOrderDetails({
        orderId: 'test-order-id',
      });

      expect(ordersPrisma.orders.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: 'test-order-id',
          }),
        }),
      );

      expect(result.data).toHaveLength(1);
      expect(result.data[0].orderId).toBe('test-order-id');
    });
  });

  describe('forceCancelOrder', () => {
    it('should successfully cancel a pending order', async () => {
      const orderId = 'test-order-id';
      const mockOrder = {
        id: orderId,
        status: 'PENDING',
        deleted_at: null,
      };

      (ordersPrisma.orders.findUnique as jest.Mock).mockResolvedValue(mockOrder);
      (ordersPrisma.orders.update as jest.Mock).mockResolvedValue({
        ...mockOrder,
        status: 'CANCELED',
      });

      const result = await service.forceCancelOrder(orderId);

      expect(result).toBe(true);
      expect(ordersPrisma.orders.update).toHaveBeenCalledWith({
        where: { id: orderId },
        data: {
          status: 'CANCELED',
          updated_at: expect.any(Date),
        },
      });
    });

    it('should throw an error for already canceled orders', async () => {
      const orderId = 'test-order-id';
      const mockOrder = {
        id: orderId,
        status: 'CANCELED',
        deleted_at: null,
      };

      (ordersPrisma.orders.findUnique as jest.Mock).mockResolvedValue(mockOrder);

      await expect(service.forceCancelOrder(orderId)).rejects.toThrow(
        'Order cannot be canceled. Current status: CANCELED',
      );
    });

    it('should throw an error when order is not found', async () => {
      const orderId = 'non-existent-order-id';

      (ordersPrisma.orders.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.forceCancelOrder(orderId)).rejects.toThrow(
        'Order not found',
      );
    });
  });
});