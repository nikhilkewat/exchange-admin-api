# Tier Management API

The Tier Management API provides CRUD operations for managing trading tiers in the exchange system. Tiers define fee structures and volume requirements for different user levels.

## Table of Contents
- [Overview](#overview)
- [Data Model](#data-model)
- [API Endpoints](#api-endpoints)
  - [Create Tier](#create-tier)
  - [Get All Tiers](#get-all-tiers)
  - [Get Tier by ID](#get-tier-by-id)
  - [Update Tier](#update-tier)
  - [Delete Tier](#delete-tier)

## Overview

Tiers are used to categorize users based on their trading volume and provide different fee structures for each tier. This API allows administrators to manage these tiers.

## Data Model

### TierDto
| Field | Type | Description |
|-------|------|-------------|
| id | string (UUID) | Unique identifier of the tier |
| name | string (optional) | Name of the tier (e.g., "Silver", "Gold") |
| daysvolume | string (optional) | Volume requirement for this tier |
| maker_fees | number (optional) | Maker fee percentage |
| taker_fees | number (optional) | Taker fee percentage |
| createdat | Date | Creation timestamp |

### CreateTierDto
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string (optional) | No | Name of the tier |
| daysvolume | string (optional) | No | Volume requirement |
| maker_fees | number (optional) | No | Maker fee percentage |
| taker_fees | number (optional) | No | Taker fee percentage |

### UpdateTierDto
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string (optional) | No | Name of the tier |
| daysvolume | string (optional) | No | Volume requirement |
| maker_fees | number (optional) | No | Maker fee percentage |
| taker_fees | number (optional) | No | Taker fee percentage |

## API Endpoints

### Create Tier
**POST** `/asset-management/tiers`

Create a new tier with the provided details.

#### Request Body
```json
{
  "name": "Silver",
  "daysvolume": "10000",
  "maker_fees": 0.1,
  "taker_fees": 0.2
}
```

#### Response
```json
{
  "id": "uuid-v4-string",
  "name": "Silver",
  "daysvolume": "10000",
  "maker_fees": 0.1,
  "taker_fees": 0.2,
  "createdat": "2025-01-16T10:30:00.000Z"
}
```

### Get All Tiers
**GET** `/asset-management/tiers`

Retrieve a paginated list of all tiers.

#### Query Parameters
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 10 | Items per page (pass 0 for all) |
| search | string | - | Search by tier name |

#### Response
```json
{
  "data": [
    {
      "id": "uuid-v4-string",
      "name": "Silver",
      "daysvolume": "10000",
      "maker_fees": 0.1,
      "taker_fees": 0.2,
      "createdat": "2025-01-16T10:30:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

### Get Tier by ID
**GET** `/asset-management/tiers/{id}`

Retrieve detailed information about a specific tier by its ID.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Tier UUID |

#### Response
```json
{
  "id": "uuid-v4-string",
  "name": "Silver",
  "daysvolume": "10000",
  "maker_fees": 0.1,
  "taker_fees": 0.2,
  "createdat": "2025-01-16T10:30:00.000Z"
}
```

### Update Tier
**PUT** `/asset-management/tiers/{id}`

Update an existing tier by its ID.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Tier UUID |

#### Request Body
```json
{
  "name": "Gold",
  "daysvolume": "50000",
  "maker_fees": 0.05,
  "taker_fees": 0.1
}
```

#### Response
```json
{
  "id": "uuid-v4-string",
  "name": "Gold",
  "daysvolume": "50000",
  "maker_fees": 0.05,
  "taker_fees": 0.1,
  "createdat": "2025-01-16T10:30:00.000Z"
}
```

### Delete Tier
**DELETE** `/asset-management/tiers/{id}`

Delete a tier by its ID.

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Tier UUID |

#### Response
HTTP 204 No Content