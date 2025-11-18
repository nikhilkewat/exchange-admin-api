# Ticketing API Documentation

## Overview
The Ticketing API provides endpoints for managing user support tickets in a helpdesk environment. It supports ticket queue management, detailed ticket views, and administrative functions for support agents.

## Authentication
All endpoints require authentication via JWT Bearer token and appropriate role permissions.

## Roles
- `SUPPORT_AGENT` - Basic ticket management permissions
- `ADMIN` - Full ticket management and macro administration permissions

## Ticket Queue

### Get Ticket Queue
```
GET /tickets/queue
```

**Query Parameters:**
| Parameter | Type   | Description                      | Required |
|-----------|--------|----------------------------------|----------|
| status    | string | Filter by ticket status          | No       |
| priority  | string | Filter by ticket priority        | No       |
| assignedTo| string | Filter by assigned agent ID      | No       |
| search    | string | Search in subject/content        | No       |
| page      | number | Page number (default: 1)         | No       |
| limit     | number | Items per page (default: 10)     | No       |

**Response:**
```json
{
  "tickets": [
    {
      "uid": "TKT-000001",
      "userId": "uuid-v4-string",
      "subject": "User cannot access their account",
      "status": "Open",
      "priority": "High",
      "assignedTo": "uuid-v4-string",
      "createdAt": "2025-01-16T10:30:00.000Z",
      "updatedAt": "2025-01-16T15:45:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

## Ticket Detail

### Get Ticket Detail
```
GET /tickets/:id
```

**Response:**
```json
{
  "uid": "TKT-000001",
  "userId": "uuid-v4-string",
  "subject": "User cannot access their account",
  "status": "Open",
  "priority": "High",
  "assignedTo": "uuid-v4-string",
  "createdAt": "2025-01-16T10:30:00.000Z",
  "updatedAt": "2025-01-16T15:45:00.000Z",
  "resolvedAt": null
}
```

### Get Ticket Messages
```
GET /tickets/:id/messages
```

**Response:**
```json
[
  {
    "id": "uuid-v4-string",
    "messageType": "User",
    "senderId": "uuid-v4-string",
    "content": "I cannot access my account. Please help!",
    "isInternal": false,
    "createdAt": "2025-01-16T10:30:00.000Z"
  }
]
```

## User Context Panel

### Get User Context
```
GET /tickets/:id/user-context
```

**Response:**
```json
{
  "id": "uuid-v4-string",
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "kycStatus": "APPROVED",
  "accountStatus": "Active",
  "createdAt": "2025-01-16T10:30:00.000Z"
}
```

### Get User Recent Activities
```
GET /tickets/:id/user-activities
```

**Query Parameters:**
| Parameter | Type   | Description                  | Required |
|-----------|--------|------------------------------|----------|
| limit     | number | Number of activities (default: 5) | No       |

**Response:**
```json
[
  {
    "id": "uuid-v4-string",
    "type": "LOGIN",
    "description": "User logged in successfully",
    "timestamp": "2025-01-16T10:30:00.000Z"
  }
]
```

## Ticket Properties Panel

### Update Ticket Status
```
PUT /tickets/:id/status
```

**Request Body:**
```json
{
  "status": "Resolved"
}
```

### Update Ticket Priority
```
PUT /tickets/:id/priority
```

**Request Body:**
```json
{
  "priority": "Medium"
}
```

### Assign Ticket
```
PUT /tickets/:id/assign
```

**Request Body:**
```json
{
  "assignedTo": "uuid-v4-string"
}
```

### Add Internal Note
```
POST /tickets/:id/internal-note
```

**Request Body:**
```json
{
  "content": "Contacted user. Waiting for additional information."
}
```

### Update Multiple Ticket Properties
```
PUT /tickets/:id/properties
```

**Request Body:**
```json
{
  "status": "Pending",
  "priority": "High",
  "assignedTo": "uuid-v4-string"
}
```

## Macros

### Get Active Macros
```
GET /tickets/macros
```

**Response:**
```json
[
  {
    "id": "uuid-v4-string",
    "name": "Account Access Issue",
    "content": "Thank you for contacting support...",
    "category": "Account",
    "isActive": true,
    "createdAt": "2025-01-16T10:30:00.000Z",
    "updatedAt": "2025-01-16T15:45:00.000Z"
  }
]
```

### Get All Macros (Admin Only)
```
GET /tickets/macros/all
```

### Create Macro (Admin Only)
```
POST /tickets/macros
```

**Request Body:**
```json
{
  "name": "New Macro",
  "content": "Macro content here...",
  "category": "General",
  "isActive": true
}
```

### Update Macro (Admin Only)
```
PUT /tickets/macros/:id
```

**Request Body:**
```json
{
  "name": "Updated Macro Name",
  "content": "Updated macro content...",
  "category": "Account",
  "isActive": false
}
```

### Delete Macro (Admin Only)
```
DELETE /tickets/macros/:id
```