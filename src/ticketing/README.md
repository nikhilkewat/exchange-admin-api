# Ticketing Module

## Overview
The Ticketing module provides a comprehensive helpdesk interface for managing user support requests. It includes features for ticket queue management, detailed ticket views with user context, and administrative tools for support agents.

## Features
1. **Ticket Queue**
   - Filterable list of tickets by status, priority, and assigned agent
   - Pagination and search capabilities

2. **Ticket Detail View**
   - Full conversation history
   - User context panel with KYC status and recent activity
   - Ticket properties panel for status, priority, and assignment management
   - Internal notes functionality

3. **Macros/Canned Responses**
   - Pre-written responses for common support scenarios
   - Category-based organization
   - Admin management interface (to be implemented)

## Module Structure
```
src/ticketing/
├── controllers/
│   └── ticketing.controller.ts
├── services/
│   └── ticketing.service.ts
├── dto/
│   └── ticket.dto.ts
├── docs/
├── README.md
├── ticketing.module.ts
└── index.ts
```

## API Endpoints

### Ticket Queue
- `GET /tickets/queue` - Get ticket queue with filtering and pagination

### Ticket Detail
- `GET /tickets/:id` - Get detailed ticket information
- `GET /tickets/:id/messages` - Get ticket conversation history

### User Context Panel
- `GET /tickets/:id/user-context` - Get user information for context panel
- `GET /tickets/:id/user-activities` - Get user recent activities

### Ticket Properties Panel
- `PUT /tickets/:id/status` - Update ticket status
- `PUT /tickets/:id/priority` - Update ticket priority
- `PUT /tickets/:id/assign` - Assign ticket to agent
- `POST /tickets/:id/internal-note` - Add internal note
- `PUT /tickets/:id/properties` - Update multiple ticket properties

### Macros
- `GET /tickets/macros` - Get all active macros
- `GET /tickets/macros/all` - Get all macros (admin only)
- `POST /tickets/macros` - Create a new macro (admin only)
- `PUT /tickets/macros/:id` - Update a macro (admin only)
- `DELETE /tickets/macros/:id` - Delete a macro (admin only)

## Database Schema
The module uses the following database tables:
- `tickets` - Main ticket information
- `ticket_message` - Conversation history
- `ticket_assignments` - Assignment history tracking
- `ticket_attachements` - Ticket attachments

## Roles and Permissions
- **SUPPORT_AGENT** - Can view tickets, update properties, and add internal notes
- **ADMIN** - Has all agent permissions plus macro management capabilities

### Page Permissions
All endpoints are protected with fine-grained page permissions:
- Page identifier: `ticketing`
- Actions: `canview`, `canadd`, `canupdate`
- See [Permissions Documentation](docs/TICKETING_PERMISSIONS.md) for details

## Integration Points
- **User Management Module** - For user context information
- **Authentication Module** - For role-based access control
- **Prisma Module** - For database operations

## Implementation Notes
1. All endpoints require authentication via JWT Bearer token
2. Role-based access control is enforced via decorators
3. Page-level permissions are enforced via the PermissionsGuard
4. All endpoints require both role and page permissions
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
7. Full macro implementation