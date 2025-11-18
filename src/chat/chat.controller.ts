import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChatService } from './chat.service';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('send-message')
  @ApiOperation({ summary: 'Send a chat message (for testing purposes)' })
  @ApiResponse({ status: 200, description: 'Message sent successfully' })
  async sendMessage(@Body() messageData: any) {
    // This is just a simple endpoint for testing
    // In a real application, you would probably want to validate the message
    // and ensure the user is authenticated
    
    const message = {
      userId: messageData.userId || 'system',
      username: messageData.username || 'System',
      message: messageData.message,
      timestamp: new Date(),
    };
    
    // Save the message
    this.chatService.saveMessage(message);
    
    return { status: 'success', message: 'Message sent' };
  }

  @Get('recent-messages')
  @ApiOperation({ summary: 'Get recent public chat messages' })
  @ApiResponse({ status: 200, description: 'Recent messages retrieved successfully' })
  async getRecentMessages() {
    const messages = this.chatService.getRecentMessages(50);
    return { status: 'success', messages };
  }

  @Get('private-messages/:userId1/:userId2')
  @ApiOperation({ summary: 'Get private messages between two users' })
  @ApiResponse({ status: 200, description: 'Private messages retrieved successfully' })
  async getPrivateMessages(
    @Param('userId1') userId1: string,
    @Param('userId2') userId2: string
  ) {
    const messages = this.chatService.getPrivateMessagesBetweenUsers(userId1, userId2);
    return { status: 'success', messages };
  }

  @Get('user-messages/:userId')
  @ApiOperation({ summary: 'Get all messages for a specific user (public and private)' })
  @ApiResponse({ status: 200, description: 'User messages retrieved successfully' })
  async getUserMessages(@Param('userId') userId: string) {
    const messages = this.chatService.getPrivateMessagesForUser(userId);
    return { status: 'success', messages };
  }
}