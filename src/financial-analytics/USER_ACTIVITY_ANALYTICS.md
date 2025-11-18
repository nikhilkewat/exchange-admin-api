# User Activity Analytics API

This module provides comprehensive analytics for user activity based on orders data, specifically tracking unique active users over different time periods (last 24 hours and last week).

## Overview

The User Activity Analytics module analyzes the `orders` table to provide insights into:
- Unique active users for different time periods
- Order patterns and user engagement
- Growth rates and trends
- Top active users with detailed profiles
- Hourly and daily activity breakdowns

## Features

### 📊 Core Analytics
- **Unique Active Users**: Count of users who placed at least one order
- **Order Volume**: Total orders and average orders per user
- **Growth Metrics**: Period-over-period growth rates
- **User Profiles**: Detailed information about most active users

### 📈 Time Periods
- **Last 24 Hours**: Real-time user activity with hourly breakdown
- **Last Week**: Weekly trends with daily breakdown
- **Custom Date Range**: Flexible date range analysis

### 🔍 Detailed Insights
- **Top Active Users**: Users with highest order counts
- **Trading Patterns**: Markets traded, order volumes
- **User Verification Status**: KYC status of active users
- **Account Creation Dates**: New vs. existing users

## API Endpoints

### REST API Endpoints

#### Get User Activity Summary
```http
GET /financial-analytics/user-activity/summary
```

**Description**: Comprehensive summary for last 24 hours and last week

**Response Example**:
```json
{
  "summary": {
    "uniqueActiveUsersLast24h": 1250,
    "uniqueActiveUsersLastWeek": 3750,
    "totalOrdersLast24h": 5200,
    "totalOrdersLastWeek": 18500,
    "averageOrdersPerUserLast24h": 4.16,
    "averageOrdersPerUserLastWeek": 4.93,
    "growthRateLast24h": 12.5,
    "growthRateLastWeek": 8.3
  },
  "last24Hours": {
    "uniqueActiveUsers": 1250,
    "totalOrders": 5200,
    "averageOrdersPerUser": 4.16,
    "topActiveUsers": [...],
    "hourlyBreakdown": [...]
  },
  "lastWeek": {
    "uniqueActiveUsers": 3750,
    "totalOrders": 18500,
    "averageOrdersPerUser": 4.93,
    "topActiveUsers": [...],
    "dailyBreakdown": [...]
  }
}
```

#### Get Custom Date Range Analytics
```http
GET /financial-analytics/user-activity/custom-range?startDate=2025-01-10&endDate=2025-01-17&limit=50
```

**Query Parameters**:
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `limit` (optional): Number of top users to return (default: 50)

#### Get Quick Counts
```http
GET /financial-analytics/user-activity/unique-users/last-24h
GET /financial-analytics/user-activity/unique-users/last-week
```

**Response Example**:
```json
{
  "uniqueActiveUsers": 1250,
  "timeRange": "Last 24 Hours"
}
```

### GraphQL Queries

#### Get User Activity Summary
```graphql
query {
  getUserActivitySummary(input: { limit: 50 }) {
    summary {
      uniqueActiveUsersLast24h
      uniqueActiveUsersLastWeek
      totalOrdersLast24h
      totalOrdersLastWeek
      averageOrdersPerUserLast24h
      averageOrdersPerUserLastWeek
      growthRateLast24h
      growthRateLastWeek
    }
    last24Hours {
      uniqueActiveUsers
      totalOrders
      topActiveUsers {
        userId
        email
        firstName
        lastName
        totalOrders
        totalVolume
        uniqueMarkets
        firstOrderAt
        lastOrderAt
        isVerified
      }
      hourlyBreakdown {
        hour
        uniqueUsers
        totalOrders
      }
    }
    lastWeek {
      uniqueActiveUsers
      totalOrders
      topActiveUsers {
        userId
        email
        firstName
        lastName
        totalOrders
        totalVolume
        uniqueMarkets
      }
      dailyBreakdown {
        date
        uniqueUsers
        totalOrders
      }
    }
  }
}
```

#### Get Custom Date Range
```graphql
query {
  getUserActivityDetails(input: { 
    startDate: "2025-01-10"
    endDate: "2025-01-17"
    limit: 25 
  }) {
    uniqueActiveUsers
    totalOrders
    averageOrdersPerUser
    topActiveUsers {
      userId
      email
      totalOrders
      totalVolume
      uniqueMarkets
    }
    dateRange {
      startDate
      endDate
    }
  }
}
```

#### Quick Count Queries
```graphql
query {
  getUniqueUsersLast24h
  getUniqueUsersLastWeek
  getTopActiveUsersLast24h(limit: 10) {
    userId
    email
    totalOrders
    totalVolume
  }
}
```

## Data Structure

### ActiveUserDetails
```typescript
{
  userId: string;           // User unique identifier
  email: string;            // User email address
  firstName?: string;       // User first name
  lastName?: string;        // User last name
  totalOrders: number;      // Total orders in time period
  totalVolume: string;      // Total trading volume
  uniqueMarkets: number;    // Number of different markets traded
  firstOrderAt: Date;       // First order timestamp
  lastOrderAt: Date;        // Last order timestamp
  accountCreatedAt?: Date;  // Account creation date
  isVerified: string;       // KYC verification status
}
```

### Activity Breakdown
```typescript
// Hourly Activity (Last 24 Hours)
{
  hour: string;           // "2025-01-17 14:00"
  uniqueUsers: number;    // Users active in this hour
  totalOrders: number;    // Orders placed in this hour
}

// Daily Activity (Last Week)
{
  date: string;           // "2025-01-17"
  uniqueUsers: number;    // Users active on this date
  totalOrders: number;    // Orders placed on this date
}
```

## Authentication & Authorization

All endpoints require:
- **JWT Authentication**: Valid JWT token
- **Permissions**: `financial-analytics` page with `canview` action

**Headers Required**:
```http
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

## Performance Considerations

### Database Optimization
- Uses raw SQL queries for complex aggregations
- Leverages existing database indexes on orders table
- Implements efficient pagination for large datasets
- Filters out deleted orders and null user IDs

### Query Patterns
- **Unique Users**: `COUNT(DISTINCT user_id)` with time filtering
- **Order Aggregation**: Grouped by user with volume calculations
- **Time Series**: Grouped by hour/date for trend analysis
- **User Details**: JOIN with main database for profile information

### Recommended Indexes
```sql
-- On orders table (should already exist)
CREATE INDEX idx_orders_created_at_user_id ON orders(created_at, user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_user_id_created_at ON orders(user_id, created_at) WHERE deleted_at IS NULL;
```

## Error Handling

### Common Error Responses

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Insufficient permissions for financial analytics",
  "error": "Forbidden"
}
```

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["startDate must be a valid ISO 8601 date string"],
  "error": "Bad Request"
}
```

## Usage Examples

### Get Today's Active Users (REST)
```bash
curl -X GET "http://localhost:8000/financial-analytics/user-activity/unique-users/last-24h" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Get Full Analytics Summary (REST)
```bash
curl -X GET "http://localhost:8000/financial-analytics/user-activity/summary?limit=25" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Custom Date Range Analysis (REST)
```bash
curl -X GET "http://localhost:8000/financial-analytics/user-activity/custom-range?startDate=2025-01-01&endDate=2025-01-15&limit=100" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

## Integration Notes

### Database Requirements
- Requires access to both `orders` database and main `exchange` database
- Orders database: For order data and activity metrics
- Main database: For user profile information

### Service Dependencies
- `OrdersPrismaService`: For orders database access
- `PrismaService`: For main database access
- `AuthModule`: For authentication and authorization

### Module Structure
```
src/financial-analytics/
├── controllers/
│   └── user-activity-analytics.controller.ts
├── services/
│   └── user-activity-analytics.service.ts
├── dto/
│   └── user-activity-analytics.dto.ts
├── types/
│   └── financial-analytics.type.ts (updated)
├── inputs/
│   └── financial-analytics.input.ts (updated)
└── resolvers/
    └── user-activity-analytics.resolver.ts
```

## Future Enhancements

### Potential Features
- **User Segmentation**: Analyze by user tiers (VIP, Premium, etc.)
- **Geographic Analysis**: User activity by country/region
- **Trading Pair Analysis**: Most popular trading pairs by active users
- **Cohort Analysis**: User retention and activity patterns
- **Real-time Metrics**: WebSocket-based live activity updates

### Performance Improvements
- **Caching**: Redis caching for frequently accessed metrics
- **Materialized Views**: Pre-computed analytics tables
- **Background Jobs**: Scheduled analytics computation
- **Data Aggregation**: Daily/hourly rolled-up tables

## Support

For questions or issues related to User Activity Analytics:
1. Check the API documentation and examples above
2. Verify your JWT token has proper permissions
3. Ensure the required database connections are working
4. Check the application logs for detailed error information

The analytics provide valuable insights into user engagement and platform usage patterns, helping administrators understand platform adoption and user behavior trends.