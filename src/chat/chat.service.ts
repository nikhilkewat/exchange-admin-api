import { Injectable } from '@nestjs/common';
import { ChatMessage } from './chat.gateway';

@Injectable()
export class ChatService {
  // Store messages in memory (in a real application, you would use a database)
  private messages: ChatMessage[] = [];

  saveMessage(message: ChatMessage) {
    this.messages.push(message);
    // Keep only the last 1000 messages to prevent memory issues
    if (this.messages.length > 1000) {
      this.messages.shift();
    }
    return message;
  }

  getRecentMessages(limit: number = 50) {
    // Return only public messages (those without recipientId)
    const publicMessages = this.messages.filter(msg => !msg.recipientId);
    return publicMessages.slice(-limit);
  }

  getUserMessages(userId: string) {
    return this.messages.filter(message => message.userId === userId);
  }

  getPrivateMessagesBetweenUsers(userId1: string, userId2: string) {
    return this.messages.filter(message => 
      (message.userId === userId1 && message.recipientId === userId2) ||
      (message.userId === userId2 && message.recipientId === userId1)
    );
  }

  getPrivateMessagesForUser(userId: string) {
    return this.messages.filter(message => 
      message.recipientId === userId || message.userId === userId
    );
  }
}