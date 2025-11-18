import { Test, TestingModule } from '@nestjs/testing';
import { TransactionNotificationService } from '../transaction-notification.service';
import { SesEmailService } from '../ses-email.service';
import { PushNotificationService } from '../push-notification.service';

describe('TransactionNotificationService', () => {
  let service: TransactionNotificationService;
  let sesEmailService: jest.Mocked<SesEmailService>;
  let pushNotificationService: jest.Mocked<PushNotificationService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionNotificationService,
        {
          provide: SesEmailService,
          useValue: {
            sendEmail: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: PushNotificationService,
          useValue: {
            sendNotificationToUser: jest.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compile();

    service = module.get<TransactionNotificationService>(TransactionNotificationService);
    sesEmailService = module.get(SesEmailService);
    pushNotificationService = module.get(PushNotificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendTransactionSuccessNotification', () => {
    it('should send both push and email notifications', async () => {
      const userId = 'test-user-id';
      const userEmail = 'test@example.com';
      const transactionData = {
        type: 'DEPOSIT' as const,
        amount: 1.5,
        asset: 'BTC',
        transactionId: 'tx-123',
        balance: 10.5,
        userName: 'Test User',
      };

      await service.sendTransactionSuccessNotification(userId, userEmail, transactionData);

      expect(pushNotificationService.sendNotificationToUser).toHaveBeenCalledWith(
        userId,
        'Deposit Successful',
        'Your deposit of 1.5 BTC has been successfully processed.',
        {
          type: 'DEPOSIT',
          amount: '1.5',
          asset: 'BTC',
          transactionId: 'tx-123',
        },
      );

      expect(sesEmailService.sendEmail).toHaveBeenCalledWith(
        userEmail,
        'Deposit Successful',
        expect.stringContaining('<title>Transaction Successful</title>'),
      );
    });
  });
});