# Trading Pairs Management

This module provides comprehensive trading pairs management functionality for the exchange admin system.

## Features

### 1. **Trading Pair Creation**
- Create new trading pairs with base and quote cryptocurrencies
- Configure precision settings for price and amount
- Set minimum and maximum trading limits
- Define trading fees for each pair
- Validation of coin existence and pair uniqueness

### 2. **Trading Pair Management**
- Retrieve all trading pairs with pagination
- Get detailed information for specific trading pairs
- Update trading pair configurations
- Soft delete trading pairs
- Search functionality by pair name

### 3. **Maintenance Mode**
- Temporarily disable trading on specific markets
- Re-enable trading after maintenance is complete
- Check maintenance status of trading pairs
- Integration with trading engine to prevent trades during maintenance

### 4. **Volume and Fee Analytics**
- Get 24-hour trading volume for individual trading pairs
- Get 24-hour trading volume for all trading pairs
- Calculate fees collected from trading activities
- Track trade count metrics

## API Endpoints

### REST API

#### Create Trading Pair
```http
POST /financial-analytics/trading-pairs
```

#### Get All Trading Pairs
```http
GET /financial-analytics/trading-pairs?page=1&limit=10&search=BTC
```

#### Get Trading Pair by ID
```http
GET /financial-analytics/trading-pairs/{id}
```

#### Update Trading Pair
```http
PUT /financial-analytics/trading-pairs/{id}
```

#### Delete Trading Pair
```http
DELETE /financial-analytics/trading-pairs/{id}
```

#### Enable Maintenance Mode
```http
POST /financial-analytics/trading-pairs/{id}/maintenance/enable
```

#### Disable Maintenance Mode
```http
POST /financial-analytics/trading-pairs/{id}/maintenance/disable
```

#### Check Maintenance Mode Status
```http
GET /financial-analytics/trading-pairs/{id}/maintenance
```

#### Get 24-Hour Volume and Fees for a Trading Pair
```http
GET /financial-analytics/trading-pairs/{id}/volume-24h
```

#### Get 24-Hour Volume and Fees for All Trading Pairs
```http
GET /financial-analytics/trading-pairs/volume-24h
```

### GraphQL API

#### Get Trading Pairs
```graphql
query GetTradingPairs($page: Int, $limit: Int, $filter: TradingPairFilter) {
  getTradingPairs(page: $page, limit: $limit, filter: $filter) {
    data {
      id
      name
      baseCoinId
      quoteCoinId
      baseCoinName
      quoteCoinName
      baseCoinSymbol
      quoteCoinSymbol
      pricePrecision
      amountPrecision
      minPrice
      maxPrice
      minAmount
      tradingFees
      state
      createdAt
      updatedAt
    }
    total
    page
    limit
    totalPages
  }
}
```

#### Get Trading Pair
```graphql
query GetTradingPair($id: ID!) {
  getTradingPair(id: $id) {
    id
    name
    baseCoinId
    quoteCoinId
    baseCoinName
    quoteCoinName
    baseCoinSymbol
    quoteCoinSymbol
    pricePrecision
    amountPrecision
    minPrice
    maxPrice
    minAmount
    tradingFees
    state
    createdAt
    updatedAt
  }
}
```

#### Create Trading Pair
```graphql
mutation CreateTradingPair($input: CreateTradingPairInput!) {
  createTradingPair(input: $input) {
    id
    name
    baseCoinId
    quoteCoinId
    baseCoinName
    quoteCoinName
    baseCoinSymbol
    quoteCoinSymbol
    pricePrecision
    amountPrecision
    minPrice
    maxPrice
    minAmount
    tradingFees
    state
    createdAt
    updatedAt
  }
}
```

#### Update Trading Pair
```graphql
mutation UpdateTradingPair($id: ID!, $input: UpdateTradingPairInput!) {
  updateTradingPair(id: $id, input: $input) {
    id
    name
    baseCoinId
    quoteCoinId
    baseCoinName
    quoteCoinName
    baseCoinSymbol
    quoteCoinSymbol
    pricePrecision
    amountPrecision
    minPrice
    maxPrice
    minAmount
    tradingFees
    state
    createdAt
    updatedAt
  }
}
```

#### Delete Trading Pair
```graphql
mutation DeleteTradingPair($id: ID!) {
  deleteTradingPair(id: $id)
}
```

#### Enable Maintenance Mode
```graphql
mutation EnableMaintenanceMode($id: ID!) {
  enableMaintenanceMode(id: $id) {
    id
    name
    state
    updatedAt
  }
}
```

#### Disable Maintenance Mode
```graphql
mutation DisableMaintenanceMode($id: ID!) {
  disableMaintenanceMode(id: $id) {
    id
    name
    state
    updatedAt
  }
}
```

#### Check Maintenance Mode Status
```graphql
query IsMaintenanceMode($id: ID!) {
  isMaintenanceMode(id: $id)
}
```

#### Get 24-Hour Volume and Fees for a Trading Pair
```graphql
query GetTradingPairVolume24h($id: ID!) {
  getTradingPairVolume24h(id: $id) {
    id
    name
    baseCoinSymbol
    quoteCoinSymbol
    volume24h
    volume24hUsd
    fees24hUsd
    tradeCount24h
  }
}
```

#### Get 24-Hour Volume and Fees for All Trading Pairs
```graphql
query GetAllTradingPairsVolume24h {
  getAllTradingPairsVolume24h {
    id
    name
    baseCoinSymbol
    quoteCoinSymbol
    volume24h
    volume24hUsd
    fees24hUsd
    tradeCount24h
  }
}
```

## State Management

Trading pairs have a state field that can be either:
- `ENABLED`: Normal trading operations
- `DISABLED`: Trading is temporarily suspended (maintenance mode)

## Security & Permissions

### Authentication
- **JWT Required**: All endpoints require valid JWT authentication
- **Bearer Token**: Include JWT in `Authorization: Bearer <token>` header

### Authorization
- **Permission**: `financial-analytics` page with `canupdate` action for write operations
- **Permission**: `financial-analytics` page with `canview` action for read operations
- **Role-Based**: Uses dynamic role-based access control
- **Guards**: Implemented with existing authentication guards

## Database Schema

### TradingGroup Table
- `id`: UUID primary key
- `name`: Unique trading pair name (e.g., "BTC/USDT")
- `baseCoinId`: Foreign key to base cryptocurrency
- `quoteCoinId`: Foreign key to quote cryptocurrency
- `pricePrecision`: Decimal precision for price
- `amountPrecision`: Decimal precision for amount
- `minPrice`: Minimum allowed price
- `maxPrice`: Maximum allowed price
- `minAmount`: Minimum allowed amount
- `tradingFees`: Trading fee percentage
- `state`: Trading pair state (ENABLED/DISABLED)
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `deletedAt`: Soft delete timestamp

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "A trading pair with this name already exists",
  "error": "Bad Request"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Trading pair with ID uuid-not-found not found",
  "error": "Not Found"
}
```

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

## Usage Examples

### Create a New Trading Pair
```bash
curl -X POST "http://localhost:8000/financial-analytics/trading-pairs" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ETH/BTC",
    "baseCoinId": "ethereum-uuid",
    "quoteCoinId": "bitcoin-uuid",
    "pricePrecision": 8,
    "amountPrecision": 8,
    "minPrice": 0.0001,
    "maxPrice": 100,
    "minAmount": 0.001,
    "tradingFees": 0.1
  }'
```

### Enable Maintenance Mode
```bash
curl -X POST "http://localhost:8000/financial-analytics/trading-pairs/pair-uuid/maintenance/enable" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Check Maintenance Mode Status
```bash
curl -X GET "http://localhost:8000/financial-analytics/trading-pairs/pair-uuid/maintenance" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get 24-Hour Volume and Fees for a Trading Pair
```bash
curl -X GET "http://localhost:8000/financial-analytics/trading-pairs/pair-uuid/volume-24h" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get 24-Hour Volume and Fees for All Trading Pairs
```bash
curl -X GET "http://localhost:8000/financial-analytics/trading-pairs/volume-24h" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Testing

### Unit Testing
```bash
npm run test financial-analytics/services/trading-pairs.service.spec.ts
npm run test financial-analytics/services/trading-pairs-volume.service.spec.ts
npm run test financial-analytics/services/trading-pairs-maintenance.service.spec.ts
```

### End-to-End Testing
```bash
npm run test:e2e financial-analytics/trading-pairs.e2e-spec.ts
```

## Related Documentation

- [Trading Pairs Maintenance Mode](TRADING_PAIRS_MAINTENANCE.md) - Detailed documentation on maintenance mode functionality
- [Financial Analytics Module](README.md) - Main module documentation
- [Order Management Analytics](ORDER_MANAGEMENT_ANALYTICS.md) - Related order analytics functionality