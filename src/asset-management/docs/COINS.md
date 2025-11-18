# Coins Management API

This document describes the Coins Management API endpoints for the exchange admin system.

## Overview

The Coins API provides CRUD operations for managing cryptocurrencies supported by the exchange. Each coin has various properties including name, symbol, pricing information, blockchain details, and fee structures.

## Base URL

All endpoints are prefixed with: `/asset-management/coins`

## Authentication

All endpoints require JWT authentication and appropriate permissions:
- `canview` permission for GET operations
- `canupdate` permission for POST, PUT, and DELETE operations

## Endpoints

### Create a new coin

**POST** `/asset-management/coins`

Creates a new cryptocurrency with its details.

#### Request Body
```json
{
  "name": "Bitcoin",
  "symbol": "BTC",
  "priceUsd": "45000.00",
  "percentChange24h": "2.5",
  "percentChange1h": "0.5",
  "percentChange7d": "5.2",
  "priceBtc": "1.0",
  "volume24": "1000000000",
  "marketCapUsd": "800000000000",
  "rank": 1,
  "isVisible": true,
  "blockchainKey": "bitcoin",
  "chain": "bitcoin",
  "contractAddress": null,
  "depositFee": 0.001,
  "minDepositAmount": 0.0001,
  "minWithdrawAmount": 0.0002,
  "precision": 8,
  "withdrawFee": 0.0005
}
```

#### Response
Returns the created coin object with a 201 status code.

### Get all coins

**GET** `/asset-management/coins`

Retrieves a paginated list of all coins. Pass `limit=0` to retrieve all coins without pagination.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, pass 0 to get all coins without pagination)
- `search` (optional): Search by coin name or symbol

#### Response
```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

When `limit=0` is passed, the response will be:
```json
{
  "data": [...all coins...],
  "total": 100,
  "page": 1,
  "limit": 100,
  "totalPages": 1
}
```

### Get coin by ID

**GET** `/asset-management/coins/{id}`

Retrieves detailed information about a specific coin by its ID.

#### Path Parameters
- `id`: Coin UUID

#### Response
Returns the coin object.

### Update coin

**PUT** `/asset-management/coins/{id}`

Updates an existing coin by its ID.

#### Path Parameters
- `id`: Coin UUID

#### Request Body
```json
{
  "name": "Bitcoin",
  "symbol": "BTC",
  "priceUsd": "46000.00",
  "percentChange24h": "3.0"
}
```

#### Response
Returns the updated coin object.

### Delete coin

**DELETE** `/asset-management/coins/{id}`

Soft deletes a coin by its ID.

#### Path Parameters
- `id`: Coin UUID

#### Response
Returns a 204 status code with no content.

## Data Models

### CoinDto
```json
{
  "id": "uuid-v4-string",
  "name": "Bitcoin",
  "symbol": "BTC",
  "priceUsd": "45000.00",
  "percentChange24h": "2.5",
  "percentChange1h": "0.5",
  "percentChange7d": "5.2",
  "priceBtc": "1.0",
  "volume24": "1000000000",
  "marketCapUsd": "800000000000",
  "rank": 1,
  "isVisible": true,
  "blockchainKey": "bitcoin",
  "chain": "bitcoin",
  "contractAddress": null,
  "depositFee": 0.001,
  "minDepositAmount": 0.0001,
  "minWithdrawAmount": 0.0002,
  "precision": 8,
  "withdrawFee": 0.0005,
  "createdAt": "2025-01-16T10:30:00.000Z",
  "updatedAt": "2025-01-16T10:30:00.000Z",
  "deletedAt": null
}
```

## Error Responses

- 400: Bad Request - Invalid input data
- 401: Unauthorized - Missing or invalid JWT token
- 403: Forbidden - Insufficient permissions
- 404: Not Found - Coin not found
- 409: Conflict - Coin with this symbol already exists