# Ticketing System Permissions

This document describes the permission system implemented for the ticketing module.

## Overview

The ticketing system implements role-based access control (RBAC) with fine-grained permissions using the platform's permission system. Each endpoint is protected by both role requirements and specific page permissions.

## Permission Structure

The ticketing system uses the page identifier `ticketing` in the pagemaster table. Permissions are granted per role and action type:

### Permission Actions
- `canview` - View tickets and related information
- `canadd` - Create new tickets and add internal notes
- `canupdate` - Update ticket properties, status, priority, and assignments
- `candelete` - Delete tickets (currently not implemented in endpoints)

## Role Permissions

### ADMIN Role
- Full access to all ticketing functionality
- `canview`, `canadd`, `canupdate`, `candelete` permissions

### SUPPORT_AGENT Role
- Access to view, create, and update tickets
- `canview`, `canadd`, `canupdate` permissions
- No delete permissions

## Protected Endpoints

All ticketing endpoints are now protected with both role and page permissions:

### Ticket Queue Operations
- `GET /tickets/queue` - Requires `canview` permission

### Ticket Detail Operations
- `GET /tickets/:id` - Requires `canview` permission
- `GET /tickets/:id/messages` - Requires `canview` permission
- `GET /tickets/:id/user-context` - Requires `canview` permission
- `GET /tickets/:id/user-activities` - Requires `canview` permission

### Ticket Update Operations
- `PUT /tickets/:id/status` - Requires `canupdate` permission
- `PUT /tickets/:id/priority` - Requires `canupdate` permission
- `PUT /tickets/:id/assign` - Requires `canupdate` permission
- `PUT /tickets/:id/properties` - Requires `canupdate` permission
- `POST /tickets/:id/internal-note` - Requires `canadd` permission

### Ticket Creation Operations
- `POST /tickets/create-with-attachments` - Requires `canadd` permission

## Database Setup

The permissions system requires an entry in the `pagemaster` table:

```sql
INSERT INTO "pagemaster" ("id", "pagename", "parentid", "createdat")
VALUES ('ticketing-page-uuid', 'ticketing', NULL, CURRENT_TIMESTAMP);
```

Role permissions are stored in the `roletransaction` table, linking roles to pages with specific action permissions.

## Migration Script

A database migration script `20250929000000-add-ticketing-page.sql` has been created to set up the required page entry and sample permissions.

## Implementation Details

The controller uses the following decorators:
- `@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)` - Applies authentication and authorization guards
- `@Roles('SUPPORT_AGENT', 'ADMIN')` - Specifies allowed roles
- `@Permissions([{ page: 'ticketing', action: 'canview|canadd|canupdate' }])` - Specifies required page permissions

The PermissionsGuard validates that the authenticated user's roles have the required permissions for the specified page and action.