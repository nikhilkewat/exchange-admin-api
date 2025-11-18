# Trading Pairs Maintenance Mode

This document explains how to use the maintenance mode feature for trading pairs, which allows administrators to temporarily disable trading on specific markets.

## Overview

The maintenance mode feature allows administrators to temporarily disable trading on specific trading pairs without permanently deleting them. This is useful for:

- Performing system maintenance on specific markets
- Temporarily suspending trading during high volatility
- Emergency situations where trading needs to be paused
- Scheduled maintenance windows

## Implementation Details

The maintenance mode functionality is implemented using the existing `state` field on trading pairs, which can be either:
- `ENABLED`: Normal trading operations
- `DISABLED`: Trading is temporarily suspended (maintenance mode)

## API Endpoints

### REST API

#### Enable Maintenance Mode
```
POST /financial-analytics/trading-pairs/{id}/maintenance/enable
```
Temporarily disables trading on the specified trading pair.

#### Disable Maintenance Mode
```
POST /financial-analytics/trading-pairs/{id}/maintenance/disable
```
Re-enables trading on the specified trading pair.

#### Check Maintenance Mode Status
```
GET /financial-analytics/trading-pairs/{id}/maintenance
```
Returns whether the specified trading pair is currently in maintenance mode.

### GraphQL API

#### Enable Maintenance Mode
```graphql
mutation {
  enableMaintenanceMode(id: "trading-pair-id") {
    id
    name
    state
  }
}
```

#### Disable Maintenance Mode
```graphql
mutation {
  disableMaintenanceMode(id: "trading-pair-id") {
    id
    name
    state
  }
}
```

#### Check Maintenance Mode Status
```graphql
query {
  isMaintenanceMode(id: "trading-pair-id")
}
```

## Service Methods

The following service methods are available in the `TradingPairsService`:

- `enableMaintenanceMode(id: string)`: Sets the trading pair state to `DISABLED`
- `disableMaintenanceMode(id: string)`: Sets the trading pair state to `ENABLED`
- `isMaintenanceMode(id: string)`: Returns a boolean indicating if the pair is in maintenance mode

Additionally, the `TradingPairsMaintenanceService` provides methods for the trading engine:
- `isTradingPairInMaintenance(tradingPairId: string)`: Checks if a specific pair is in maintenance mode
- `getAllPairsInMaintenance()`: Gets all trading pairs currently in maintenance mode
- `getMaintenanceDetails()`: Gets detailed information about all pairs in maintenance mode

## Usage Examples

### Using the REST API

Enable maintenance mode for a trading pair:
```bash
curl -X POST \
  http://localhost:3000/financial-analytics/trading-pairs/123e4567-e89b-12d3-a456-426614174000/maintenance/enable \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'Content-Type: application/json'
```

Check if a trading pair is in maintenance mode:
```bash
curl -X GET \
  http://localhost:3000/financial-analytics/trading-pairs/123e4567-e89b-12d3-a456-426614174000/maintenance \
  -H 'Authorization: Bearer YOUR_JWT_TOKEN'
```

### Using the GraphQL API

Enable maintenance mode:
```graphql
mutation {
  enableMaintenanceMode(id: "123e4567-e89b-12d3-a456-426614174000") {
    id
    name
    state
    updatedAt
  }
}
```

## Integration with Trading Engine

The trading engine should use the `TradingPairsMaintenanceService.isTradingPairInMaintenance()` method to check if trading is allowed on a pair before executing any trades. This service is exported from the FinancialAnalyticsModule and can be injected into trading engine components.

Example usage in trading engine:
```typescript
@Injectable()
export class TradingEngineService {
  constructor(
    private tradingPairsMaintenanceService: TradingPairsMaintenanceService
  ) {}

  async executeTrade(tradeRequest: TradeRequest): Promise<TradeResult> {
    // Check if the trading pair is in maintenance mode
    const isInMaintenance = await this.tradingPairsMaintenanceService.isTradingPairInMaintenance(
      tradeRequest.tradingPairId
    );
    
    if (isInMaintenance) {
      throw new BadRequestException('Trading is temporarily disabled for this pair due to maintenance');
    }
    
    // Proceed with trade execution
    return this.performTradeExecution(tradeRequest);
  }
}
```

## Permissions

The maintenance mode endpoints require the same permissions as other trading pair management operations:
- `financial-analytics:canupdate` for enabling/disabling maintenance mode
- `financial-analytics:canview` for checking maintenance mode status

## Best Practices

1. **Notification**: Notify users when maintenance mode is enabled for a trading pair
2. **Logging**: Log all maintenance mode changes for audit purposes
3. **Communication**: Clearly communicate the reason and expected duration of maintenance
4. **Testing**: Test the maintenance mode functionality in a staging environment before using in production
5. **Monitoring**: Monitor the system to ensure maintenance mode is working as expected