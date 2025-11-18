import { Test, TestingModule } from '@nestjs/testing';
import { WebhooksService } from './webhooks.service';

describe('WebhooksService', () => {
  let service: WebhooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WebhooksService],
    }).compile();

    service = module.get<WebhooksService>(WebhooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processFireblocksWebhook', () => {
    it('should process Fireblocks webhook data', async () => {
      const body = { type: 'TRANSACTION_CREATED', data: {} };
      const headers = { 'content-type': 'application/json' };
      
      // Mock console.log to verify logging
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      await service.processFireblocksWebhook(body, headers);

      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Processing Fireblocks webhook:',
        { body, headers }
      );
      
      consoleLogSpy.mockRestore();
    });
  });
});