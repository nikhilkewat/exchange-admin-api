# Order Management Analytics

## Overview

The Order Management Analytics feature provides comprehensive insights into user trading activities on the exchange. This module allows administrators to monitor, analyze, and gain valuable insights into order patterns, user behavior, and trading performance.

## Key Features

1. **Volume Analysis**: Track total trading volume and order counts over time
2. **Order Status Tracking**: Monitor order fill rates and status distributions
3. **User Segmentation**: Analyze trading patterns by user verification status
4. **Trading Pair Performance**: Identify the most popular trading pairs
5. **Order Type Distribution**: Understand the prevalence of different order types
6. **Time-based Analytics**: View hourly and daily trading activity patterns

## API Endpoints

### REST API

#### Get Order Management Analytics
```
GET /financial-analytics/orders/analytics
```

**Query Parameters:**
- `tradingPair` (optional): Filter by trading pair (e.g., "BTC/USDT")
- `currency` (optional): Currency for calculations (default: "USD")
- `startDate` (optional): Start date for analytics (YYYY-MM-DD)
- `endDate` (optional): End date for analytics (YYYY-MM-DD)
- `status` (optional): Filter by order status (PENDING, PARTIALLY_FILLED, FILLED, CANCELED, REJECTED)
- `orderType` (optional): Filter by order type (LIMIT, MARKET, STOP_LIMIT, STOP_MARKET)
- `userSegment` (optional): Filter by user verification status (VERIFIED, UNVERIFIED, PENDING)

**Response:**
```json
{
  "totalVolumeUsd": "45,680,000.00",
  "totalOrders": 28500,
  "averageOrderUsd": 1603.16,
  "uniqueUsers": 4250,
  "fillRate": 89.5,
  "averageFillTimeMinutes": 24.5,
  "byStatus": [
    {
      "status": "FILLED",
      "count": 25000,
      "volume": "40,500,000.00",
      "percentage": 87.7
    }
  ],
  "byOrderType": [
    {
      "type": "LIMIT",
      "count": 18500,
      "volume": "32,500,000.00",
      "percentage": 64.9
    }
  ],
  "topTradingPairs": [
    {
      "pair": "BTC/USDT",
      "count": 8500,
      "volume": "18,500,000.00",
      "averagePrice": "42000.00"
    }
  ],
  "hourlyActivity": [
    {
      "hour": "14:00",
      "orders": 1250,
      "volume": "2,850,000.00"
    }
  ],
  "dailyTrends": [
    {
      "date": "2025-01-15",
      "orders": 1850,
      "volume": "3,200,000.00"
    }
  ],
  "byUserSegment": [
    {
      "segment": "VERIFIED",
      "averageAmount": 1850.75,
      "count": 9500,
      "volume": "17,581,625.00"
    }
  ]
}
```

### GraphQL API

#### Get Order Management Analytics
```graphql
query {
  orderManagementAnalytics(
    tradingPair: "BTC/USDT"
    startDate: "2025-01-01"
    endDate: "2025-12-31"
    status: "FILLED"
    orderType: "LIMIT"
    userSegment: "VERIFIED"
  ) {
    totalVolumeUsd
    totalOrders
    averageOrderUsd
    uniqueUsers
    fillRate
    averageFillTimeMinutes
    byStatus {
      status
      count
      volume
      percentage
    }
    byOrderType {
      type
      count
      volume
      percentage
    }
    topTradingPairs {
      pair
      count
      volume
      averagePrice
    }
    hourlyActivity {
      hour
      orders
      volume
    }
    dailyTrends {
      date
      orders
      volume
    }
    byUserSegment {
      segment
      averageAmount
      count
      volume
    }
  }
}
```

## Data Model

The Order Management Analytics feature pulls data from two primary sources:

1. **Orders Database**: Contains detailed order information including:
   - Order ID
   - User ID
   - Market/Trading Pair
   - Order Type
   - Status
   - Size and Price
   - Timestamps

2. **Main Database**: Contains user information including:
   - User ID
   - Verification Status

## Permissions

Access to the Order Management Analytics requires the following permissions:
- Page: `financial-analytics`
- Action: `canview`

## Implementation Details

The service is implemented in the following files:
- `src/financial-analytics/services/order-management.service.ts`: Core business logic
- `src/financial-analytics/controllers/order-management.controller.ts`: REST API endpoints
- `src/financial-analytics/resolvers/order-management.resolver.ts`: GraphQL resolvers
- `src/financial-analytics/dto/order-management.dto.ts`: Data transfer objects
- `src/financial-analytics/services/order-management.service.spec.ts`: Unit tests

## Future Enhancements

Planned improvements for the Order Management Analytics feature:
1. Real-time streaming analytics
2. Advanced filtering options
3. Export functionality (CSV, Excel)
4. Custom report generation
5. Alerting system for unusual trading patterns
6. Integration with third-party analytics tools