# Financial & Transaction Analytics Module

## Overview

This module provides comprehensive financial and transaction analytics for the exchange admin system, focusing on wallet and balance analytics. It offers insights into user behavior, cryptocurrency preferences, and financial patterns across the platform.

## Features

### 🏦 Wallet & Balance Analytics

#### 1. **User Wallet Creation Analytics**
- **Total wallets created**: Overall count across all cryptocurrencies
- **Users with wallets**: Number of unique users who have created wallets
- **Average wallets per user**: Efficiency metric for user engagement
- **Time-based trends**: Wallet creation in last 24h, 7 days, and 30 days
- **Cryptocurrency breakdown**: Wallet distribution by coin type

#### 2. **Total User Balances**
- **Balance by cryptocurrency**: Total holdings across all users
- **USD equivalent values**: Real-time conversion using current prices
- **Holder statistics**: Number of users holding each cryptocurrency
- **Balance distribution**: Average, maximum, and minimum balances
- **Portfolio insights**: Comprehensive balance analytics

#### 3. **Zero Balance Users Analysis**
- **Empty wallet identification**: Users with no funds
- **Activity status**: Active vs inactive user classification
- **Percentage calculations**: Zero balance rates by cryptocurrency
- **Engagement metrics**: User retention and activity analysis

#### 4. **High-Value Users (Whales)**
- **Configurable thresholds**: Custom minimum balance settings
- **Portfolio breakdown**: Detailed holdings by cryptocurrency
- **KYC status correlation**: Verification status of high-value users
- **Risk assessment**: Large holder identification and monitoring
- **Paginated results**: Efficient handling of large datasets

#### 5. **Currency Preferences**
- **Popularity rankings**: Most preferred cryptocurrencies
- **User adoption rates**: Percentage of users holding each coin
- **Portfolio allocation**: Value distribution across cryptocurrencies
- **Market insights**: User behavior and preferences analysis

### 📈 Trading Analytics

#### 6. **24-Hour Trading Volume**
- **Total trading volume**: Volume across all trading pairs in the last 24 hours
- **USD equivalent**: Real-time conversion to USD value
- **Real-time data**: Up-to-date trading activity metrics

## API Endpoints

### REST API Endpoints

#### Wallet Creation Analytics
```http
GET /financial-analytics/wallet/creation-analytics
```

**Query Parameters:**
- `coinSymbol` (optional): Filter by cryptocurrency (e.g., 'BTC', 'ETH')
- `currency` (optional): Currency for calculations (default: 'USD')
- `startDate` (optional): Start date for analytics (YYYY-MM-DD)
- `endDate` (optional): End date for analytics (YYYY-MM-DD)

**Response Example:**
```json
{
  "totalWallets": 15000,
  "totalUsersWithWallets": 5000,
  "averageWalletsPerUser": 3.2,
  "walletsLast24h": 850,
  "walletsLast7Days": 5200,
  "walletsLast30Days": 22500,
  "byCryptocurrency": [
    { "coinSymbol": "BTC", "walletCount": 4500 },
    { "coinSymbol": "ETH", "walletCount": 3800 },
    { "coinSymbol": "USDT", "walletCount": 6700 }
  ]
}
```

#### Total User Balances
```http
GET /financial-analytics/wallet/total-balances
```

**Response Example:**
```json
[
  {
    "coinSymbol": "BTC",
    "coinName": "Bitcoin",
    "totalBalance": "1,250.75000000",
    "totalBalanceUsd": "75,500,000.00",
    "holdersCount": 4500,
    "averageBalance": "275.50000000",
    "averageBalanceUsd": "15,000.00",
    "maxBalance": "500.00000000",
    "minBalance": "0.00010000"
  }
]
```

#### Zero Balance Users
```http
GET /financial-analytics/wallet/zero-balance-users
```

**Response Example:**
```json
{
  "totalZeroBalanceUsers": 1250,
  "totalActiveUsers": 8750,
  "zeroBalancePercentage": 12.5,
  "byCryptocurrency": [
    { "coinSymbol": "BTC", "zeroBalanceCount": 5500 },
    { "coinSymbol": "ETH", "zeroBalanceCount": 4200 }
  ]
}
```

#### High-Value Users (Whales)
```http
GET /financial-analytics/wallet/high-value-users
```

**Query Parameters:**
- `minBalance` (optional): Minimum balance threshold in USD (default: 10000)
- `currency` (optional): Currency for calculations (default: 'USD')
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50, use 0 for all records)

**Response Example:**
```json
{
  "data": [
    {
      "userId": "uuid-v4-string",
      "email": "whale@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "totalBalanceUsd": "2,500,000.00",
      "kycStatus": "APPROVED",
      "createdAt": "2024-03-15T10:30:00.000Z",
      "holdings": [
        {
          "coinSymbol": "BTC",
          "balance": "50.75000000",
          "balanceUsd": "2,100,000.00"
        }
      ]
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 50,
  "totalPages": 3,
  "hasNext": true,
  "hasPrev": false
}
```

#### Currency Preferences
```http
GET /financial-analytics/wallet/currency-preferences
```

**Response Example:**
```json
[
  {
    "coinSymbol": "BTC",
    "coinName": "Bitcoin",
    "userCount": 4500,
    "userPercentage": 65.5,
    "totalVolume": "1,250.75000000",
    "totalValueUsd": "75,500,000.00",
    "portfolioPercentage": 15.8,
    "popularityRank": "HIGH"
  }
]
```

#### 24-Hour Trading Volume
```http
GET /financial-analytics/transactions/volume-24h
```

**Response Example:**
```json
{
  "volume24h": "12500000.00000000",
  "volume24hUsd": "12,500,000.00"
}
```

### Transaction Analytics Endpoints

#### Deposit Analytics
```http
GET /financial-analytics/transactions/deposits
```

**Query Parameters:**
- `coinSymbol` (optional): Filter by cryptocurrency symbol
- `currency` (optional): Currency for calculations (default: 'USD')
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `userSegment` (optional): Filter by user verification status

**Response Example:**
```json
{
  "totalVolumeUsd": "15,750,000.00",
  "totalDeposits": 12500,
  "averageDepositUsd": 1260.50,
  "uniqueDepositors": 3420,
  "successRate": 95.8,
  "successRateLast24h": 98.2,
  "byPaymentMethod": [
    {
      "method": "BANK_TRANSFER",
      "count": 8500,
      "volume": "12,500,000.00",
      "percentage": 68.5
    }
  ],
  "byUserSegment": [
    {
      "segment": "VERIFIED",
      "averageAmount": 1850.75,
      "count": 9500,
      "volume": "17,581,625.00"
    }
  ],
  "dailyTrends": [
    {
      "date": "2025-01-15",
      "deposits": 450,
      "volume": "680,500.00",
      "successRate": 96.2
    }
  ]
}
```

#### Withdrawal Analytics
```http
GET /financial-analytics/transactions/withdrawals
```

**Response Example:**
```json
{
  "totalVolumeUsd": "8,920,000.00",
  "totalWithdrawals": 7800,
  "averageWithdrawalUsd": 1144.87,
  "uniqueWithdrawers": 2890,
  "successRate": 92.5,
  "averageProcessingTimeHours": 24.5,
  "byDestination": [
    {
      "destination": "EXTERNAL_WALLET",
      "count": 4200,
      "volume": "5,580,000.00",
      "percentage": 53.8
    }
  ],
  "processingTimeDistribution": [
    {
      "timeRange": "< 1 hour",
      "count": 3200,
      "percentage": 41.0
    }
  ],
  "failureAnalysis": [
    {
      "reason": "INSUFFICIENT_BALANCE",
      "count": 320,
      "percentage": 52.4
    }
  ]
}
```

#### Trading Activity Analytics
```http
GET /financial-analytics/transactions/trading-activity
```

**Response Example:**
```json
{
  "totalVolumeUsd": "45,680,000.00",
  "totalTrades": 28500,
  "averageTradeUsd": 1603.16,
  "uniqueTraders": 4250,
  "totalFeesUsd": "125,680.50",
  "averageFeePercentage": 0.275,
  "buySellBreakdown": [
    {
      "type": "BUY",
      "count": 16200,
      "volume": "26,800,000.00",
      "percentage": 56.8
    }
  ],
  "topTradingPairs": [
    {
      "pair": "BTC/USDT",
      "count": 8500,
      "volume": "18,500,000.00",
      "fees": "51,000.00"
    }
  ],
  "hourlyActivity": [
    {
      "hour": "14:00",
      "trades": 1250,
      "volume": "2,850,000.00"
    }
  ],
  "dailyTrends": [
    {
      "date": "2025-01-15",
      "trades": 1850,
      "volume": "3,200,000.00",
      "fees": "8,800.00"
    }
  ]
}
```

## GraphQL API

### Available Queries

#### Wallet Creation Analytics
```graphql
query GetWalletCreationAnalytics($input: WalletAnalyticsInput) {
  getWalletCreationAnalytics(input: $input) {
    totalWallets
    totalUsersWithWallets
    averageWalletsPerUser
    walletsLast24h
    walletsLast7Days
    walletsLast30Days
    byCryptocurrency {
      coinSymbol
      walletCount
    }
  }
}
```

#### Total User Balances
```graphql
query GetTotalUserBalances($input: WalletAnalyticsInput) {
  getTotalUserBalances(input: $input) {
    coinSymbol
    coinName
    totalBalance
    totalBalanceUsd
    holdersCount
    averageBalance
    averageBalanceUsd
    maxBalance
    minBalance
  }
}
```

#### Zero Balance Users
```graphql
query GetZeroBalanceUsers($input: WalletAnalyticsInput) {
  getZeroBalanceUsers(input: $input) {
    totalZeroBalanceUsers
    totalActiveUsers
    zeroBalancePercentage
    byCryptocurrency {
      coinSymbol
      zeroBalanceCount
    }
  }
}
```

#### High-Value Users
```graphql
query GetHighValueUsers($input: HighValueUsersInput) {
  getHighValueUsers(input: $input) {
    data {
      userId
      email
      firstName
      lastName
      totalBalanceUsd
      kycStatus
      createdAt
      holdings {
        coinSymbol
        balance
        balanceUsd
      }
    }
    total
    page
    limit
    totalPages
    hasNext
    hasPrev
  }
}
```

#### Currency Preferences
```graphql
query GetCurrencyPreferences {
  getCurrencyPreferences {
    coinSymbol
    coinName
    userCount
    userPercentage
    totalVolume
    totalValueUsd
    portfolioPercentage
    popularityRank
  }
}
```

### GraphQL Variables Examples

```json
{
  "input": {
    "coinSymbol": "BTC",
    "currency": "USD",
    "startDate": "2025-01-01",
    "endDate": "2025-12-31",
    "page": 1,
    "limit": 20
  }
}
```

## Security & Permissions

### Authentication
- **JWT Required**: All endpoints require valid JWT authentication
- **Bearer Token**: Include JWT in `Authorization: Bearer <token>` header

### Authorization
- **Permission**: `financial-analytics` page with `canview` action
- **Role-Based**: Uses dynamic role-based access control
- **Guards**: Implemented with existing authentication guards

### Example Authorization Header
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Database Queries

### Performance Optimization
- **Raw SQL**: Complex aggregations use optimized raw SQL queries
- **Indexes**: Leverages existing database indexes for performance
- **Pagination**: Efficient pagination for large datasets
- **Caching**: Ready for Redis caching implementation

### Key Database Tables Used
- `Users`: User information and KYC status
- `UserWallet`: Wallet creation and configuration
- `UserWalletTransaction`: Balance calculations and transactions
- `Coins`: Cryptocurrency information and pricing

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
  "message": "Forbidden - insufficient permissions for financial analytics",
  "error": "Forbidden"
}
```

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["minBalance must be a positive number"],
  "error": "Bad Request"
}
```

## Usage Examples

### Using with Postman
1. Set up authentication with JWT token
2. Import the OpenAPI/Swagger schema
3. Test endpoints with sample data

### Using with curl
```bash
# Get wallet creation analytics
curl -X GET "http://localhost:8000/financial-analytics/wallet/creation-analytics" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Get high-value users with custom threshold
curl -X GET "http://localhost:8000/financial-analytics/wallet/high-value-users?minBalance=50000&limit=25" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Using with JavaScript/TypeScript
```typescript
// Fetch wallet analytics
const response = await fetch('/financial-analytics/wallet/creation-analytics', {
  headers: {
    'Authorization': `Bearer ${jwtToken}`,
    'Content-Type': 'application/json',
  },
});

const analytics = await response.json();
console.log('Total wallets:', analytics.totalWallets);
```

## Monitoring & Analytics

### Key Metrics to Monitor
1. **Wallet Growth Rate**: Track wallet creation trends
2. **User Engagement**: Monitor active vs inactive users
3. **Whale Activity**: High-value user behavior patterns
4. **Currency Adoption**: Cryptocurrency preference shifts
5. **Zero Balance Rates**: User retention indicators

### Business Intelligence Integration
- **Data Export**: JSON format compatible with BI tools
- **Real-time Updates**: Live data from current database state
- **Historical Analysis**: Date range filtering for trend analysis
- **Custom Reporting**: Flexible filtering and sorting options

## Future Enhancements

### Planned Features
1. **Transaction Volume Analytics**: Daily/monthly transaction patterns
2. **Deposit/Withdrawal Trends**: Money flow analysis
3. **Geographic Analytics**: User distribution by country
4. **Risk Metrics**: Advanced whale monitoring and alerts
5. **Predictive Analytics**: Machine learning insights
6. **Export Functionality**: CSV/Excel export capabilities
7. **Real-time Dashboards**: Live updating analytics
8. **Custom Date Ranges**: Advanced filtering options

### Performance Improvements
1. **Caching Layer**: Redis implementation for faster responses
2. **Database Optimization**: Query performance tuning
3. **Batch Processing**: Background analytics calculation
4. **API Rate Limiting**: Prevent abuse and ensure stability

## Testing

### REST API Testing
Use the Swagger UI at `http://localhost:8000/docs` to explore and test all endpoints.

### GraphQL Testing
Access GraphQL Playground at `http://localhost:8000/graphql` for interactive query testing.

### Unit Testing
```bash
npm run test
npm run test:cov  # With coverage
```

### End-to-End Testing
```bash
npm run test:e2e
```