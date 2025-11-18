# Extended Transaction Logs Endpoint

## Overview
This document describes the extended transaction logs endpoint that works with the dedicated `transaction_logs` table. This endpoint provides a more comprehensive view of all transaction activities in the system.

## Endpoint
```
GET /financial-analytics/transaction-logs-ext
```

## Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | integer | No | Page number (default: 1) |
| limit | integer | No | Items per page, use 0 for all records (default: 20) |
| startDate | string | No | Start date in YYYY-MM-DD format |
| endDate | string | No | End date in YYYY-MM-DD format |
| userId | string | No | Filter by user ID |
| currency | string | No | Filter by currency symbol (e.g., BTC, ETH) |
| status | string | No | Filter by transaction status |
| transactionType | string | No | Filter by transaction type |
| minAmount | number | No | Minimum amount filter |
| maxAmount | number | No | Maximum amount filter |
| referenceId | string | No | Filter by reference ID |

## Response Format
```json
{
  "data": [
    {
      "id": "uuid-v4-string",
      "userId": "uuid-v4-string",
      "sourceWalletId": "uuid-v4-string",
      "destinationWalletId": "uuid-v4-string",
      "amount": 0.12345678,
      "currency": "BTC",
      "transactionType": "DEPOSIT",
      "status": "CONFIRMED",
      "fee": 0.0001,
      "referenceId": "ref-12345",
      "description": "Deposit from external wallet",
      "timestamp": "2025-01-01T12:00:00.000Z"
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 20,
  "totalPages": 5,
  "hasNext": true,
  "hasPrev": false
}
```

## Database Schema
The endpoint works with the `transaction_logs` table which has the following structure:

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to Users table |
| sourceWalletId | UUID | Source wallet ID (nullable) |
| destinationWalletId | UUID | Destination wallet ID (nullable) |
| amount | DECIMAL(20,8) | Transaction amount |
| currency | VARCHAR(10) | Currency symbol |
| transactionType | VARCHAR(20) | Type of transaction |
| status | VARCHAR(20) | Status of transaction |
| fee | DECIMAL(20,8) | Transaction fee (nullable) |
| referenceId | VARCHAR(255) | Reference ID (nullable) |
| description | TEXT | Description (nullable) |
| ipAddress | VARCHAR(45) | IP address (nullable) |
| userAgent | TEXT | User agent (nullable) |
| metadata | JSONB | Additional metadata (nullable) |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Update timestamp |

## Usage Examples

### Get all transaction logs
```bash
curl -X GET "http://localhost:8000/financial-analytics/transaction-logs-ext" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get transaction logs with pagination
```bash
curl -X GET "http://localhost:8000/financial-analytics/transaction-logs-ext?page=2&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Filter by date range
```bash
curl -X GET "http://localhost:8000/financial-analytics/transaction-logs-ext?startDate=2025-01-01&endDate=2025-12-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Filter by user ID
```bash
curl -X GET "http://localhost:8000/financial-analytics/transaction-logs-ext?userId=USER_UUID" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Filter by currency and status
```bash
curl -X GET "http://localhost:8000/financial-analytics/transaction-logs-ext?currency=BTC&status=CONFIRMED" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Permissions
This endpoint requires the `financial-analytics:canview` permission.