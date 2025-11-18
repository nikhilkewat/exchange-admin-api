# Ticketing System Documentation

## Overview
The Ticketing System is a comprehensive helpdesk solution designed to manage user support requests efficiently. It provides a three-pane interface for support agents to handle tickets with maximum context and minimal module switching.

## Key Features

### 1. Ticket Queue
- Filterable list of tickets by status, priority, and assigned agent
- Search functionality across ticket subjects and content
- Pagination for efficient data loading

### 2. Ticket Detail View
- Full chronological conversation thread
- User Context Panel with key user information
- Ticket Properties Panel for managing ticket attributes
- Internal notes functionality for agent collaboration

### 3. User Context Panel
- Displays user's full name, email, and UID
- Shows current KYC and account status
- Provides summary of last 5 user activities
- Direct link to full User Detail Page

### 4. Ticket Properties Panel
- Change ticket status (Open, Pending, Resolved)
- Adjust priority levels (Low, Medium, High)
- Assign tickets to agents or teams
- Add internal notes visible only to admins

### 5. Macros/Canned Responses
- Pre-written responses for common scenarios
- Category-based organization
- Admin management interface
- Easy application to reply boxes

## Database Schema

### Core Tables
1. **Tickets** - Main ticket information
2. **TicketMessages** - Conversation history
3. **TicketMacros** - Canned responses
4. **TicketAssignments** - Assignment history tracking

### Enums
1. **TicketStatus** - OPEN, PENDING, RESOLVED, CLOSED
2. **TicketPriority** - LOW, MEDIUM, HIGH
3. **TicketMessageType** - USER, AGENT, INTERNAL_NOTE

## API Endpoints

### Ticket Management
- `GET /tickets/queue` - Retrieve ticket queue with filters
- `GET /tickets/:id` - Get detailed ticket information
- `GET /tickets/:id/messages` - Retrieve conversation history

### User Context
- `GET /tickets/:id/user-context` - Get user information
- `GET /tickets/:id/user-activities` - Get recent user activities

### Ticket Properties
- `PUT /tickets/:id/status` - Update ticket status
- `PUT /tickets/:id/priority` - Update ticket priority
- `PUT /tickets/:id/assign` - Assign ticket to agent
- `POST /tickets/:id/internal-note` - Add internal note
- `PUT /tickets/:id/properties` - Update multiple properties

### Macros
- `GET /tickets/macros` - Get active macros
- `GET /tickets/macros/all` - Get all macros (admin only)
- `POST /tickets/macros` - Create new macro (admin only)
- `PUT /tickets/macros/:id` - Update macro (admin only)
- `DELETE /tickets/macros/:id` - Delete macro (admin only)

## Module Structure
```
src/ticketing/
├── controllers/
│   ├── ticketing.controller.ts
│   └── ticketing.controller.spec.ts
├── services/
│   ├── ticketing.service.ts
│   └── ticketing.service.spec.ts
├── dto/
│   └── ticket.dto.ts
├── docs/
│   └── TICKETING_API.md
├── README.md
├── ticketing.module.ts
└── index.ts
```

## Integration Points
- **User Management Module** - For user context information
- **Authentication Module** - For role-based access control
- **Prisma Module** - For database operations

## Roles and Permissions
- **SUPPORT_AGENT** - Can view tickets, update properties, add internal notes
- **ADMIN** - Has all agent permissions plus macro management capabilities

## Implementation Notes
1. All endpoints require JWT authentication
2. Role-based access control is enforced via decorators
3. Pagination is implemented with page/limit parameters
4. Search functionality supports partial matching
5. Internal notes are only visible to administrators
6. Ticket UIDs follow the format TKT-XXXXXX

## Future Enhancements
1. Ticket tagging system
2. SLA tracking and alerts
3. Ticket merging functionality
4. Customer satisfaction surveys
5. Reporting and analytics dashboard
6. Email integration for ticket notifications