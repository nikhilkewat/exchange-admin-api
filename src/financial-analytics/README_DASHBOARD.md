# Admin Dashboard Module

## Overview
The Admin Dashboard module provides a comprehensive overview of key metrics for exchange administrators. It aggregates data from various sources to give a real-time view of the platform's performance.

## Key Features
1. **Total Pending KYC** - Count of users awaiting KYC verification
2. **Total Users** - Total number of registered users
3. **24h Order Count** - Number of orders placed in the last 24 hours
4. **24h Order Count by Type** - Buy/Sell order bifurcation in the last 24 hours
5. **24h Order Count by Status** - Pending/Filled/Other order breakdown in the last 24 hours
6. **24h Deposits (USD)** - Total deposit volume in the last 24 hours
7. **24h Withdrawals (USD)** - Total withdrawal volume in the last 24 hours
8. **24h Fee Revenue (USD)** - Total fees collected in the last 24 hours
9. **User Growth** - New user registrations in the last 24 hours
10. **Trading Volume** - Total trading volume in the last 24 hours
11. **Trading Volume by Currency** - Trading volume breakdown by currency in the last 24 hours
12. **Trading Volume in Different Currencies** - Trading volume expressed in BTC, ETH, and SOL
13. **Deposit vs Withdrawal Volumes** - Comparison of deposit and withdrawal volumes

## API Endpoints

### GET /dashboard/admin-metrics
Retrieve all admin dashboard metrics in a single response.

**Response:**
```json
{
  "totalPendingKyc": 125,
  "totalUsers": 15000,
  "ordersLast24h": 24,
  "ordersLast24hByType": {
    "buy": 12,
    "sell": 12
  },
  "ordersLast24hByStatus": {
    "pending": 20,
    "filled": 4,
    "other": 0
  },
  "depositsLast24hUsd": "15,750,000.00",
  "withdrawalsLast24hUsd": "12,500,000.00",
  "feeRevenueLast24hUsd": "250,000.00",
  "userGrowthLast24h": 1250,
  "tradingVolumeLast24hUsd": "45,680,000.00 USD",
  "tradingVolumeLast24hBtc": "1,142.000000 BTC",
  "tradingVolumeLast24hEth": "22,840.0000 ETH",
  "tradingVolumeLast24hSol": "456,800.00 SOL",
  "tradingVolumeByCurrency": [
    { "currency": "BTC", "volume": "12,500,000.00" },
    { "currency": "ETH", "volume": "8,750,000.00" },
    { "currency": "USDT", "volume": "24,430,000.00" }
  ],
  "depositWithdrawalComparison": {
    "deposits": "15,750,000.00",
    "withdrawals": "12,500,000.00",
    "netFlow": "3,250,000.00"
  },
  "depositWithdrawalTrends": [
    { "date": "2025-01-10", "deposits": "2,500,000.00", "withdrawals": "1,800,000.00" },
    { "date": "2025-01-11", "deposits": "3,200,000.00", "withdrawals": "2,100,000.00" },
    { "date": "2025-01-12", "deposits": "1,800,000.00", "withdrawals": "3,200,000.00" },
    { "date": "2025-01-13", "deposits": "4,100,000.00", "withdrawals": "2,500,000.00" },
    { "date": "2025-01-14", "deposits": "3,150,000.00", "withdrawals": "1,900,000.00" }
  ]
}
```

## Data Sources
- **User Management Module** - For pending KYC count, total users, and user growth metrics
- **Order Management Module** - For order count and trading volume metrics
- **Wallet Analytics Module** - For deposit and withdrawal volume metrics
- **Revenue Analytics Module** - For fee revenue metrics

## Roles and Permissions
- **ADMIN** - Can access all dashboard metrics

## Implementation Notes
1. All monetary values are converted to USD for consistent reporting
2. Time-based metrics use a rolling 24-hour window
3. Volume calculations include only completed transactions
4. Net flow is calculated as (Deposits - Withdrawals)
5. Trading volume by currency extracts the base currency from market pairs (e.g., "BTC-USDT" -> "BTC")
6. Order status breakdown includes:
   - **Pending**: Orders that are awaiting execution
   - **Filled**: Orders that have been completely executed
   - **Other**: Orders with other statuses (canceled, rejected, etc.)
7. Trading volume in different currencies:
   - **BTC**: Trading volume expressed in Bitcoin
   - **ETH**: Trading volume expressed in Ethereum
   - **SOL**: Trading volume expressed in Solana