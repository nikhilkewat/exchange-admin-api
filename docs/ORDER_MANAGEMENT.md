# Order Management API

## Overview
The Order Management API provides endpoints for viewing and managing user orders with enhanced capabilities for risk management.

## New Features

### 1. Search Orders by Order ID
The existing `GET /financial-analytics/orders/user-details` endpoint now supports filtering by Order ID in addition to User ID.

**Parameters:**
- `orderId` (optional): Filter by specific order ID

**Example Request:**
```bash
GET /financial-analytics/orders/user-details?orderId=f47ac10b-58cc-4372-a567-0e02b2c3d479
```

### 2. Force Cancel Order (Risk Management)
A new endpoint has been added to force cancel orders for risk management purposes.

**Endpoint:**
```
PUT /financial-analytics/orders/force-cancel/{orderId}
```

**Description:**
This endpoint allows administrators to force cancel open orders when necessary for risk management. It can only be used on orders that are not already canceled, filled, or rejected.

**Permissions Required:**
- Page: `financial-analytics`
- Action: `canview`

**Response:**
```json
{
  "success": true,
  "message": "Order successfully canceled"
}
```

**Error Responses:**
- Order not found: `{"success": false, "message": "Order not found"}`
- Order cannot be canceled: `{"success": false, "message": "Order cannot be canceled. Current status: FILLED"}`

## Existing Functionality

### Get Order Management Analytics
```
GET /financial-analytics/orders/analytics
```

### Get User Order Details
```
GET /financial-analytics/orders/user-details
```

Supports filtering by:
- `userId`: Filter by user ID
- `userEmail`: Filter by user email
- `orderId`: Filter by order ID (NEW)
- `startDate`/`endDate`: Date range filtering
- `status`: Filter by order status
- `orderType`: Filter by order type
- `tradingPair`: Filter by trading pair
- `page`/`limit`: Pagination controls

## Order Statuses
- `PENDING`: Order is open and waiting to be filled
- `PARTIALLY_FILLED`: Order has been partially filled
- `FILLED`: Order has been completely filled
- `CANCELED`: Order has been canceled
- `REJECTED`: Order was rejected

## Risk Management Guidelines
1. The force cancel endpoint should only be used in exceptional circumstances
2. Only orders with status `PENDING` or `PARTIALLY_FILLED` can be force canceled
3. All force cancel actions are logged for audit purposes
4. Proper permissions are required to use this functionality