import { Test, TestingModule } from '@nestjs/testing';
import { TicketingService } from './ticketing.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TicketingService', () => {
  let service: TicketingService;
  let prisma: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketingService,
        {
          provide: PrismaService,
          useValue: {
            tickets: {
              findMany: jest.fn(),
              count: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              create: jest.fn(),
            },
            ticket_message: {
              findMany: jest.fn(),
              create: jest.fn(),
            },
            users: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TicketingService>(TicketingService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getTicketQueue', () => {
    it('should return paginated tickets', async () => {
      const mockTickets = [
        { id: '1', subject: 'Test Ticket 1' },
        { id: '2', subject: 'Test Ticket 2' },
      ];
      const mockCount = 2;

      (prisma.tickets.findMany as jest.Mock).mockResolvedValue(mockTickets);
      (prisma.tickets.count as jest.Mock).mockResolvedValue(mockCount);

      const result = await service.getTicketQueue({}, 1, 10);

      expect(result.tickets).toEqual(mockTickets);
      expect(result.total).toEqual(mockCount);
      expect(result.page).toEqual(1);
      expect(result.limit).toEqual(10);
    });
  });

  describe('getTicketDetail', () => {
    it('should return ticket details', async () => {
      const mockTicket = { id: '1', subject: 'Test Ticket' };
      (prisma.tickets.findUnique as jest.Mock).mockResolvedValue(mockTicket);

      const result = await service.getTicketDetail('1');

      expect(result).toEqual(mockTicket);
    });
  });

  describe('createTicketWithAttachments', () => {
    it('should create a ticket with message and no attachments', async () => {
      const mockTicket = {
        id: '1',
        user_id: 'user1',
        subject: 'Test Ticket',
        priority: 'MEDIUM',
        ticket_message: [{ id: 'msg1', message: 'Test message' }],
        ticket_attachements: [],
      };

      (prisma.tickets.count as jest.Mock).mockResolvedValue(0);
      (prisma.tickets.create as jest.Mock).mockResolvedValue(mockTicket);

      const result = await service.createTicketWithAttachments(
        'user1',
        'Test Ticket',
        'Test message',
      );

      expect(result).toEqual(mockTicket);
      expect(prisma.tickets.create).toHaveBeenCalled();
    });
  });
});