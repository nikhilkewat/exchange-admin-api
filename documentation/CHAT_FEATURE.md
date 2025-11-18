# Chat Feature Documentation

## Overview

The Chat feature provides real-time communication capabilities using WebSockets (Socket.IO). This feature allows users to exchange messages in real-time with presence detection and typing indicators.

## Architecture

The chat feature is implemented as a NestJS module with the following components:

1. **ChatGateway** - Handles WebSocket connections and events
2. **ChatService** - Manages chat business logic and message storage
3. **ChatController** - Provides REST API endpoints for chat functionality
4. **DTOs** - Data transfer objects for validation

## WebSocket Events

### Client to Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `joinChat` | `{ userId: string, username: string }` | User joins the chat room |
| `sendMessage` | `{ message: string, userId: string, username: string }` | Send a message to all users |
| `typing` | `{ userId: string, username: string, isTyping: boolean }` | Indicate typing status |

### Server to Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `newMessage` | `{ userId: string, username: string, message: string, timestamp: Date }` | New message received |
| `userJoined` | `{ socketId: string, userId: string, username: string }` | User joined the chat |
| `userLeft` | `{ socketId: string }` | User left the chat |
| `userTyping` | `{ userId: string, username: string, isTyping: boolean }` | User typing status |
| `connectedUsers` | Array of `{ socketId: string, userId: string }` | List of connected users (sent to new users) |
| `recentMessages` | Array of message objects | Recent chat history (sent to new users) |

## REST API Endpoints

### POST `/chat/send-message`

Send a chat message via REST API.

**Request Body:**
```json
{
  "userId": "string",
  "username": "string",
  "message": "string"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Message sent"
}
```

### GET `/chat/recent-messages`

Retrieve recent chat messages.

**Response:**
```json
{
  "status": "success",
  "messages": [
    {
      "userId": "string",
      "username": "string",
      "message": "string",
      "timestamp": "date"
    }
  ]
}
```

## Implementation Details

### ChatGateway

The ChatGateway handles all WebSocket connections and events. It maintains a map of connected users and broadcasts messages to all connected clients.

Key features:
- User presence detection
- Message broadcasting
- Typing indicators
- Recent message history for new users

### ChatService

The ChatService manages chat business logic including:
- Storing messages in memory (with a limit to prevent memory issues)
- Retrieving recent messages
- Filtering messages by user

### Security Considerations

1. **Authentication**: In a production environment, you should implement proper authentication for WebSocket connections.
2. **Rate Limiting**: Implement rate limiting to prevent spam.
3. **Message Sanitization**: Sanitize messages to prevent XSS attacks.
4. **CORS Configuration**: Configure CORS appropriately for your domain.

## Client Implementation

To use the chat feature in a client application:

1. Connect to the WebSocket server:
```javascript
const socket = io('http://localhost:8000');
```

2. Join the chat:
```javascript
socket.emit('joinChat', { userId: '123', username: 'john_doe' });
```

3. Listen for events:
```javascript
socket.on('newMessage', (message) => {
  console.log(`${message.username}: ${message.message}`);
});
```

4. Send messages:
```javascript
socket.emit('sendMessage', { 
  message: 'Hello world!', 
  userId: '123', 
  username: 'john_doe' 
});
```

## Testing

The chat module includes unit tests for both the gateway and service components. Run tests with:

```bash
npm run test
```

## Future Enhancements

Possible future enhancements for the chat feature:

1. **Message Persistence**: Store messages in a database
2. **Private Messaging**: Implement direct messaging between users
3. **Chat Rooms**: Support multiple chat rooms
4. **Message Reactions**: Allow users to react to messages
5. **File Sharing**: Enable file sharing in chat
6. **Message Encryption**: Implement end-to-end encryption
7. **Message History**: Persistent message history across sessions