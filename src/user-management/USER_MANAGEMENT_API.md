# User Management API Documentation

## Overview
This document describes the API endpoints for user management features including user listing, search, detailed views, and administrative actions.

## Features Implemented

### 1. User List & Search
- **Endpoint**: `GET /user-management/users`
- **Description**: A comprehensive, searchable, and filterable table of all registered users
- **Response Fields**:
  - UID
  - Email
  - KYC Status (tag)
  - Account Status (Active/Suspended)
  - Links to view balances and history
- **Searchable by**: UID/Email/Phone
- **Filterable by**: Status
- **Pagination**: Required for performance

### 2. User Detail Page
Organized into tabs:

#### Profile Tab
- **Endpoint**: `GET /user-management/users/{id}/profile`
- **Description**: All personal info, registered devices, IP history

#### Wallets Tab
- **Endpoint**: `GET /user-management/users/{id}/wallets`
- **Description**: A list of all crypto balances with their USD equivalents

#### History Tab
- **Trade History**: `GET /user-management/users/{id}/trade-history`
- **Order History**: `GET /user-management/users/{id}/order-history`
- **Deposit History**: `GET /user-management/users/{id}/deposit-history`
- **Withdrawal History**: `GET /user-management/users/{id}/withdrawal-history`
- **Description**: Separate, filterable tables for each history type. Each entry links to the relevant transaction or order ID.

#### Activity Tab
- **Endpoint**: `GET /user-management/users/{id}/activity`
- **Description**: A log of user logins, password changes, etc.

### 3. User Action Panel
- **Endpoint**: `POST /user-actions/execute`
- **Description**: Administrative actions available on the User Detail Page
- **Actions**:
  - Suspend Account
  - Ban Account
  - Freeze Withdrawals (for this user only)
  - Reset 2FA
  - Trigger Password Reset
  - Edit User Fee Tier
  - Assign Role
  - Remove Role
- **Audit Trail**: All actions are comprehensively logged in the admin audit trail with detailed information including:
  - Action type and description
  - Timestamp of action
  - Previous and new status values (where applicable)
  - Role information (for role-related actions)
  - Fee tier changes (for fee tier actions)
  - 2FA reset details (for 2FA reset actions)

## API Endpoints

### User List & Search
```
GET /user-management/users
```

### User Detail - Profile
```
GET /user-management/users/{id}/profile
```

### User Detail - Wallets
```
GET /user-management/users/{id}/wallets
```

### User Detail - Trade History
```
GET /user-management/users/{id}/trade-history
```

### User Detail - Order History
```
GET /user-management/users/{id}/order-history
```

### User Detail - Deposit History
```
GET /user-management/users/{id}/deposit-history
```

### User Detail - Withdrawal History
```
GET /user-management/users/{id}/withdrawal-history
```

### User Detail - Activity Log
```
GET /user-management/users/{id}/activity
```

### User Action Panel
```
POST /user-actions/execute
```

## Permissions
All endpoints require appropriate JWT authentication and permissions:
- `canview` for read operations
- `canupdate` for action operations

## Data Models

### UserManagementResponseDto
Represents a user in the user list

### UserProfileDto
Represents detailed profile information for a user

### UserWalletDto
Represents a user's wallet information

### UserTradeHistoryDto
Represents a user's trade history entry

### UserOrderHistoryDto
Represents a user's order history entry

### UserDepositHistoryDto
Represents a user's deposit history entry

### UserWithdrawalHistoryDto
Represents a user's withdrawal history entry

### UserActivityDto
Represents a user's activity log entry

### UserActionDto
Represents a user action request

### UserActionResponseDto
Represents a user action response