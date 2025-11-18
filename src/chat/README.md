# Chat Module

This module provides real-time chat functionality using WebSockets (Socket.IO).

## Features

- Real-time messaging between connected users
- User presence detection (join/leave notifications)
- Typing indicators
- Message history for new users
- **One-to-one private messaging**
- **Private typing indicators**

## WebSocket Events

### Client to Server

1. `joinChat` - User joins the chat
   - Payload: `{ userId: string, username: string }`

2. `sendMessage` - Send a public message to all users
   - Payload: `{ message: string }`

3. `sendPrivateMessage` - Send a private message to a specific user
   - Payload: `{ message: string, recipientId: string }`

4. `typing` - Indicate typing status for public messages
   - Payload: `{ userId: string, username: string, isTyping: boolean }`

5. `typingPrivate` - Indicate typing status for private messages
   - Payload: `{ recipientId: string, isTyping: boolean }`

### Server to Client

1. `newMessage` - New public message received
   - Payload: `{ userId: string, username: string, message: string, timestamp: Date }`

2. `privateMessage` - New private message received
   - Payload: `{ userId: string, username: string, message: string, timestamp: Date, recipientId: string }`

3. `privateMessageSent` - Confirmation that a private message was sent
   - Payload: `{ userId: string, username: string, message: string, timestamp: Date, recipientId: string }`

4. `userJoined` - User joined the chat
   - Payload: `{ socketId: string, userId: string, username: string }`

5. `userLeft` - User left the chat
   - Payload: `{ socketId: string, userId: string, username: string }`

6. `userTyping` - User typing status for public messages
   - Payload: `{ userId: string, username: string, isTyping: boolean }`

7. `userTypingPrivate` - User typing status for private messages
   - Payload: `{ userId: string, username: string, recipientId: string, isTyping: boolean }`

8. `connectedUsers` - List of currently connected users (sent to new users)
   - Payload: Array of `{ socketId: string, userId: string, username: string }`

9. `recentMessages` - Recent chat history (sent to new users)
   - Payload: Array of message objects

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

Retrieve recent public chat messages.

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

### GET `/chat/private-messages/:userId1/:userId2`

Retrieve private messages between two users.

**Response:**
```json
{
  "status": "success",
  "messages": [
    {
      "userId": "string",
      "username": "string",
      "message": "string",
      "timestamp": "date",
      "recipientId": "string"
    }
  ]
}
```

### GET `/chat/user-messages/:userId`

Retrieve all messages for a specific user (both public and private).

**Response:**
```json
{
  "status": "success",
  "messages": [
    {
      "userId": "string",
      "username": "string",
      "message": "string",
      "timestamp": "date",
      "recipientId": "string" // Optional, only for private messages
    }
  ]
}
```

## Usage

1. Connect to the WebSocket server at `/`
2. Emit `joinChat` event with user information
3. Listen for incoming events
4. Emit `sendMessage` to send public messages
5. Emit `sendPrivateMessage` to send private messages
6. Emit `typing` to indicate typing status for public messages
7. Emit `typingPrivate` to indicate typing status for private messages

## Example Client Code

```javascript
const socket = io('http://localhost:8000');

// Join chat
socket.emit('joinChat', { userId: '123', username: 'john_doe' });

// Listen for new public messages
socket.on('newMessage', (message) => {
  console.log(`${message.username}: ${message.message}`);
});

// Listen for new private messages
socket.on('privateMessage', (message) => {
  console.log(`[Private] ${message.username}: ${message.message}`);
});

// Send a public message
socket.emit('sendMessage', { 
  message: 'Hello everyone!' 
});

// Send a private message
socket.emit('sendPrivateMessage', { 
  message: 'Hello friend!', 
  recipientId: '456' 
});
```

## One-to-One Chat Features

The one-to-one chat functionality allows users to send private messages to specific users:

1. **Private Messaging**: Users can send direct messages to other connected users
2. **Private Typing Indicators**: Users can see when someone is typing a private message to them
3. **Message History**: Users can retrieve their private message history
4. **User Presence**: See who is currently online

## Security Considerations

1. **Authentication**: In a production environment, you should implement proper authentication for WebSocket connections.
2. **Rate Limiting**: Implement rate limiting to prevent spam.
3. **Message Sanitization**: Sanitize messages to prevent XSS attacks.
4. **CORS Configuration**: Configure CORS appropriately for your domain.
5. **Private Message Validation**: Validate that users can only access their own private messages.

## Testing

The chat module includes unit tests for both the gateway and service components. Run tests with:

```bash
npm run test
```

## Future Enhancements

Possible future enhancements for the chat feature:

1. **Message Persistence**: Store messages in a database
2. **Message Reactions**: Allow users to react to messages
3. **File Sharing**: Enable file sharing in chat
4. **Message Encryption**: Implement end-to-end encryption
5. **Message History**: Persistent message history across sessions
6. **Message Read Status**: Track if messages have been read
7. **Group Chats**: Support multiple user group conversations