# Tier Management

The Tier Management module provides CRUD operations for managing trading tiers in the exchange system.

## Overview

Tiers are used to categorize users based on their trading volume and provide different fee structures for each tier. This module allows administrators to create, read, update, and delete tiers.

## Features

- Create new tiers with name, volume requirements, and fee structures
- Retrieve lists of tiers with pagination and search capabilities
- Get detailed information about specific tiers
- Update existing tier information
- Delete tiers

## API Endpoints

All endpoints are prefixed with `/asset-management/tiers` and require authentication with appropriate permissions.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create a new tier |
| GET | `/` | Get all tiers (with pagination) |
| GET | `/:id` | Get a specific tier by ID |
| PUT | `/:id` | Update a specific tier by ID |
| DELETE | `/:id` | Delete a specific tier by ID |

## Data Model

The tier model includes the following fields:

- `id` (string, UUID) - Unique identifier
- `name` (string, optional) - Tier name (e.g., "Silver", "Gold")
- `daysvolume` (string, optional) - Volume requirement
- `maker_fees` (decimal, optional) - Maker fee percentage
- `taker_fees` (decimal, optional) - Taker fee percentage
- `createdat` (datetime) - Creation timestamp

## Permissions

All tier management endpoints require the `asset-management` permission with appropriate actions:
- `canview` for read operations
- `canupdate` for create, update, and delete operations

## Usage

To use the tier management API, ensure you have the proper authentication token and permissions. All requests should include an `Authorization: Bearer <token>` header.