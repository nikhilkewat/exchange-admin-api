# Pending KYC Users Feature

This document describes the implementation for retrieving users with pending KYC status and calculating the days since submission.

## Overview

The new endpoint `/user-management/users/pending-kyc` allows administrators to retrieve a list of users who have submitted KYC documents but are still pending verification. For each user, the system calculates and returns the number of days since their KYC documents were submitted.

## Endpoint Details

### GET /user-management/users/pending-kyc

Retrieve users with pending KYC status, including days since submission.

#### Query Parameters

- `page` (optional): Page number (default: 1, ignored when limit=0)
- `limit` (optional): Items per page (default: 10, use 0 for all users)
- `sortBy` (optional): Sort field (default: docSubmissionDate)
- `sortOrder` (optional): Sort order asc/desc (default: asc)

#### Response Format

The response includes all standard user fields plus two additional fields for pending KYC users:

- `docSubmissionDate`: The date when the user submitted their KYC documents
- `kycPendingDays`: The number of days since the KYC documents were submitted

#### Example Response

```json
{
  "data": [
    {
      "id": "user-uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "isVerified": "PENDING",
      "docSubmissionDate": "2025-09-10T10:00:00.000Z",
      "kycPendingDays": 9,
      "roles": ["USER"],
      "roleCount": 1,
      "createdAt": "2025-09-01T10:00:00.000Z",
      "updatedAt": "2025-09-10T10:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "hasNext": false,
  "hasPrev": false
}
```

## Implementation Details

### Service Layer

The `getPendingKycUsers` method in `UserManagementService`:

1. Filters users where `isVerified` equals `Process.PENDING`
2. Calculates the number of days since `docSubmissionDate` for each user
3. Returns paginated results with the additional `kycPendingDays` field

### Data Transformation

The `mapToUserResponse` method was updated to:

1. Check if a user has pending KYC status (`isVerified === Process.PENDING`)
2. If so, calculate the difference between current date and `docSubmissionDate`
3. Add the `kycPendingDays` field to the response DTO

### Days Calculation Logic

The calculation uses the following approach:

```typescript
const submissionDate = new Date(user.docSubmissionDate);
const currentDate = new Date();
const timeDiff = currentDate.getTime() - submissionDate.getTime();
kycPendingDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
```

This calculation:
- Gets the difference in milliseconds between current date and submission date
- Converts to days (1000ms * 3600s * 24h = 86,400,000 ms/day)
- Uses `Math.ceil` to round up to the next full day

## Usage Examples

### Get all pending KYC users (paginated)

```bash
GET /user-management/users/pending-kyc?page=1&limit=10
```

### Get all pending KYC users (no pagination)

```bash
GET /user-management/users/pending-kyc?limit=0
```

### Sort by submission date (newest first)

```bash
GET /user-management/users/pending-kyc?sortBy=docSubmissionDate&sortOrder=desc
```

## Security

This endpoint follows the same security model as other user management endpoints:

- Requires JWT authentication
- Enforces role-based access control
- Uses dynamic permission validation with the `user-management` page and `canview` action

## Error Handling

Standard error responses apply:
- 401: Unauthorized (missing or invalid JWT)
- 403: Forbidden (insufficient permissions)
- 500: Internal server error (unexpected issues)