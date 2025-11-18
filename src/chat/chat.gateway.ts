import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JoinChatDto, SendMessageDto, TypingDto, SendPrivateMessageDto, PrivateTypingDto } from './dtos/chat.dto';
import { ChatService } from './chat.service';

export interface ChatMessage {
  userId: string;
  username: string;
  message: string;
  timestamp: Date;
  recipientId?: string; // For private messages
}

export interface PrivateMessage extends ChatMessage {
  recipientId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*', // Configure this appropriately for production
  },
})
@UsePipes(new ValidationPipe({ transform: true }))
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('ChatGateway');
  private connectedUsers: Map<string, { userId: string; username: string }> = new Map(); // socketId -> {userId, username}

  constructor(private readonly chatService: ChatService) {}

  afterInit(server: Server) {
    this.logger.log('Chat Gateway Initialized');
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Client connected: ${client.id}`);
    // You can authenticate the user here if needed
    // For now, we'll just log the connection
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    // Remove user from connected users map
    const user = this.connectedUsers.get(client.id);
    this.connectedUsers.delete(client.id);
    
    // Broadcast to all clients that a user has left
    if (user) {
      this.server.emit('userLeft', { 
        socketId: client.id,
        userId: user.userId,
        username: user.username
      });
    }
  }

  @SubscribeMessage('joinChat')
  handleJoinChat(
    @MessageBody() data: JoinChatDto,
    @ConnectedSocket() client: Socket,
  ) {
    // Store user info
    this.connectedUsers.set(client.id, {
      userId: data.userId,
      username: data.username
    });
    
    // Broadcast to all clients that a new user has joined
    this.server.emit('userJoined', {
      socketId: client.id,
      userId: data.userId,
      username: data.username,
    });
    
    // Send list of currently connected users to the new user
    const connectedUsersList = Array.from(this.connectedUsers.entries()).map(([socketId, user]) => ({
      socketId,
      userId: user.userId,
      username: user.username
    }));
    client.emit('connectedUsers', connectedUsersList);
    
    // Send recent messages to the new user
    const recentMessages = this.chatService.getRecentMessages(20);
    client.emit('recentMessages', recentMessages);
    
    return { status: 'success', message: 'Joined chat successfully' };
  }

  @SubscribeMessage('sendMessage')
  handleSendMessage(
    @MessageBody() data: SendMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const sender = this.connectedUsers.get(client.id);
    if (!sender) {
      return { status: 'error', message: 'User not found' };
    }

    const chatMessage: ChatMessage = {
      userId: sender.userId,
      username: sender.username,
      message: data.message,
      timestamp: new Date(),
    };

    // Save message
    this.chatService.saveMessage(chatMessage);

    // Broadcast message to all connected clients
    this.server.emit('newMessage', chatMessage);
    
    return { status: 'success', message: 'Message sent' };
  }

  @SubscribeMessage('sendPrivateMessage')
  handlePrivateMessage(
    @MessageBody() data: SendPrivateMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    const sender = this.connectedUsers.get(client.id);
    if (!sender) {
      return { status: 'error', message: 'User not found' };
    }

    // Find recipient socket
    let recipientSocketId: string | null = null;
    for (const [socketId, user] of this.connectedUsers.entries()) {
      if (user.userId === data.recipientId) {
        recipientSocketId = socketId;
        break;
      }
    }

    if (!recipientSocketId) {
      return { status: 'error', message: 'Recipient not found or offline' };
    }

    const privateMessage: PrivateMessage = {
      userId: sender.userId,
      username: sender.username,
      message: data.message,
      timestamp: new Date(),
      recipientId: data.recipientId,
    };

    // Save private message
    this.chatService.saveMessage(privateMessage);

    // Send message to recipient
    const recipientSocket = this.server.sockets.sockets.get(recipientSocketId);
    if (recipientSocket) {
      recipientSocket.emit('privateMessage', privateMessage);
    }

    // Send confirmation to sender
    client.emit('privateMessageSent', privateMessage);

    return { status: 'success', message: 'Private message sent' };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: TypingDto,
    @ConnectedSocket() client: Socket,
  ) {
    const sender = this.connectedUsers.get(client.id);
    if (!sender) {
      return { status: 'error', message: 'User not found' };
    }

    // Broadcast typing status to all other clients
    client.broadcast.emit('userTyping', {
      userId: sender.userId,
      username: sender.username,
      isTyping: data.isTyping,
    });
    
    return { status: 'success' };
  }

  @SubscribeMessage('typingPrivate')
  handlePrivateTyping(
    @MessageBody() data: PrivateTypingDto,
    @ConnectedSocket() client: Socket,
  ) {
    const sender = this.connectedUsers.get(client.id);
    if (!sender) {
      return { status: 'error', message: 'User not found' };
    }

    // Find recipient socket
    let recipientSocketId: string | null = null;
    for (const [socketId, user] of this.connectedUsers.entries()) {
      if (user.userId === data.recipientId) {
        recipientSocketId = socketId;
        break;
      }
    }

    if (!recipientSocketId) {
      return { status: 'error', message: 'Recipient not found or offline' };
    }

    // Send typing status to recipient
    const recipientSocket = this.server.sockets.sockets.get(recipientSocketId);
    if (recipientSocket) {
      recipientSocket.emit('userTypingPrivate', {
        userId: sender.userId,
        username: sender.username,
        recipientId: data.recipientId,
        isTyping: data.isTyping,
      });
    }

    return { status: 'success' };
  }
}