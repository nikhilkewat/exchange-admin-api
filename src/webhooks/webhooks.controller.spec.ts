import { Test, TestingModule } from '@nestjs/testing';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';

describe('WebhooksController', () => {
  let controller: WebhooksController;
  let service: WebhooksService;

  const mockWebhooksService = {
    processFireblocksWebhook: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WebhooksController],
      providers: [
        {
          provide: WebhooksService,
          useValue: mockWebhooksService,
        },
      ],
    }).compile();

    controller = module.get<WebhooksController>(WebhooksController);
    service = module.get<WebhooksService>(WebhooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleFireblocksWebhook', () => {
    it('should process Fireblocks webhook and return status', async () => {
      const body = { type: 'TRANSACTION_CREATED', data: {} };
      const headers = { 'content-type': 'application/json' };
      
      mockWebhooksService.processFireblocksWebhook.mockResolvedValue(undefined);

      const result = await controller.handleFireblocksWebhook(body, headers);

      expect(service.processFireblocksWebhook).toHaveBeenCalledWith(body, headers);
      expect(result).toEqual({ status: 'received' });
    });
  });
});