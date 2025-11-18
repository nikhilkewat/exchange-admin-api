# Revenue Analytics API

## Overview
The Revenue Analytics API provides comprehensive tracking and analysis of all revenue streams including trading fees, withdrawal fees, and other income sources with powerful filtering and trend analysis capabilities.

## Endpoints

### 1. Get Revenue Analytics Overview
```
GET /financial-analytics/revenue/overview
```

**Description:**
Retrieve comprehensive analytics about all revenue streams with date-range filtering and trend analysis.

**Query Parameters:**
- `startDate` (optional): Start date for analytics (YYYY-MM-DD)
- `endDate` (optional): End date for analytics (YYYY-MM-DD)
- `timeRange` (optional): Time range for grouping data (daily, weekly, monthly)
- `tradingPair` (optional): Filter by specific trading pair (e.g., BTC/USDT)
- `coinSymbol` (optional): Filter by cryptocurrency (e.g., BTC)

**Response:**
```json
{
  "totalRevenueUsd": "125,000.00",
  "tradingFeesUsd": "85,500.00",
  "withdrawalFeesUsd": "22,750.00",
  "otherRevenueUsd": "16,750.00",
  "totalTransactions": 28500,
  "averageRevenuePerTransactionUsd": 1850.75,
  "bySource": [
    {
      "source": "TRADING_FEES",
      "amount": "85,500.00",
      "percentage": 68.4
    },
    {
      "source": "WITHDRAWAL_FEES",
      "amount": "22,750.00",
      "percentage": 18.2
    },
    {
      "source": "OTHER",
      "amount": "16,750.00",
      "percentage": 13.4
    }
  ],
  "byTradingPair": [
    {
      "pair": "BTC/USDT",
      "fees": "42,500.00",
      "volume": "17,000,000.00",
      "feeRate": 0.25
    }
  ],
  "byCryptocurrency": [
    {
      "coin": "BTC",
      "fees": "12,500.00",
      "count": 850
    }
  ],
  "dailyTrends": [
    { "date": "2025-01-15", "revenue": "18,500.00" },
    { "date": "2025-01-14", "revenue": "17,200.00" }
  ],
  "weeklyTrends": [
    { "week": "2025-W03", "revenue": "125,000.00" },
    { "week": "2025-W02", "revenue": "118,500.00" }
  ],
  "monthlyTrends": [
    { "month": "2025-01", "revenue": "525,000.00" },
    { "month": "2024-12", "revenue": "485,750.00" }
  ],
  "byUserSegment": [
    {
      "segment": "VERIFIED",
      "revenue": "105,000.00",
      "count": 22500
    }
  ]
}
```

### 2. Get Detailed Revenue Breakdown
```
GET /financial-analytics/revenue/detailed
```

**Description:**
Retrieve detailed breakdown of all revenue-generating transactions.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (use 0 for all records, default: 20)
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `revenueType` (optional): Filter by revenue type (TRADING_FEE, WITHDRAWAL_FEE, DEPOSIT_FEE, OTHER)
- `tradingPair` (optional): Filter by trading pair
- `coinSymbol` (optional): Filter by cryptocurrency

## Revenue Streams Tracked

### 1. Trading Fees
- Maker/Taker fees from completed trades
- Calculated based on trade volume and fee schedule
- Tracked per trading pair

### 2. Withdrawal Fees
- Fees charged on cryptocurrency withdrawals
- Based on blockchain network fees and exchange markup
- Tracked per cryptocurrency

### 3. Other Revenue Streams
- Deposit fees (if applicable)
- Account maintenance fees
- Premium feature fees
- Listing fees

## Time Range Filtering

### Daily Trends
Provides revenue data grouped by calendar days for detailed analysis.

### Weekly Trends
Groups revenue data by ISO week numbers (YYYY-WXX format) for weekly performance tracking.

### Monthly Trends
Groups revenue data by calendar months (YYYY-MM format) for long-term trend analysis.

## Security & Permissions

**Required Permissions:**
- Page: `financial-analytics`
- Action: `canview`

All endpoints require a valid JWT token with appropriate permissions.

## Usage Examples

**Get monthly revenue for January 2025:**
```bash
GET /financial-analytics/revenue/overview?startDate=2025-01-01&endDate=2025-01-31
```

**Get revenue by BTC trading pairs:**
```bash
GET /financial-analytics/revenue/overview?coinSymbol=BTC
```

**Get weekly trends:**
```bash
GET /financial-analytics/revenue/overview?timeRange=weekly
```

## Data Accuracy

The revenue analytics system:
- Calculates fees in real-time from transaction data
- Converts all values to USD using current market prices
- Provides both gross and net revenue figures
- Tracks trends with daily, weekly, and monthly granularity