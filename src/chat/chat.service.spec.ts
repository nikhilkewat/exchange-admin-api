import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  let service: ChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChatService],
    }).compile();

    service = module.get<ChatService>(ChatService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should save and retrieve messages', () => {
    const message = {
      userId: '123',
      username: 'testuser',
      message: 'Hello world',
      timestamp: new Date(),
    };

    service.saveMessage(message);
    const messages = service.getRecentMessages();
    
    expect(messages).toHaveLength(1);
    expect(messages[0]).toEqual(message);
  });
});