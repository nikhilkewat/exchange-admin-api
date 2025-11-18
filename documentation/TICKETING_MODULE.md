# Ticketing Module Documentation

## Overview
The Ticketing Module is a comprehensive helpdesk solution designed to manage user support requests efficiently. It provides a three-pane interface for support agents to handle tickets with maximum context and minimal module switching.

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
- Change ticket status (Open, Pending, Resolved, Closed)
- Adjust priority levels (Low, Medium, High)
- Assign tickets to agents or teams
- Add internal notes visible only to admins

### 5. Macros/Canned Responses
- Pre-written responses for common scenarios
- Category-based organization
- Admin management interface (to be fully implemented)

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
├── README.md
├── ticketing.module.ts
└── index.ts
```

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

## Database Schema

### Core Tables
1. **tickets** - Main ticket information
2. **ticket_message** - Conversation history
3. **ticket_assignments** - Assignment history tracking
4. **ticket_attachements** - Ticket attachments

### Fields
- **tickets**: id, user_id, subject, status, priority, assigned_to, created_at, updated_at, resolved_at
- **ticket_message**: id, ticket_id, message_by, sender_id, message, is_internal, created_at
- **ticket_assignments**: id, ticket_id, assigned_from, assigned_to, assigned_by, reason, created_at
- **ticket_attachements**: id, ticket_id, attachement_url, created_at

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
7. Full macro implementation with categories and search