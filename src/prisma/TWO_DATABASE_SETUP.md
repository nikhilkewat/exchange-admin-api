# Two-Database Setup Guide

This project uses two separate databases to organize data efficiently:

## Database Structure

### 1. Main Database (`exchange_db_url`)
**Service**: `PrismaService`
**Contains**:
- Users and authentication data
- User wallets and balances  
- Coins and cryptocurrency information
- User wallet transactions (deposits/withdrawals)
- Core exchange functionality

### 2. Orders Database (`exchange_order_db_url`)  
**Service**: `OrdersPrismaService`
**Contains**:
- Trading orders
- Order history
- Order matching data
- Trading-specific information

## Environment Configuration

Ensure these environment variables are set:

```bash
# Main exchange database
exchange_db_url="postgresql://user:password@localhost:5432/exchange_main"

# Orders database  
exchange_order_db_url="postgresql://user:password@localhost:5432/exchange_orders"
```

## Usage in Services

### Importing Both Services

```typescript
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';

@Injectable()
export class YourService {
  constructor(
    private readonly prisma: PrismaService,           // Main database
    private readonly ordersPrisma: OrdersPrismaService // Orders database
  ) {}
}
```

### Example Operations

```typescript
// Get user from main database
const user = await this.prisma.user.findUnique({
  where: { id: userId }
});

// Get user's orders from orders database
const orders = await this.ordersPrisma.order.findMany({
  where: { userId: userId }
});

// Update wallet in main database
await this.prisma.userWallet.update({
  where: { id: walletId },
  data: { balance: newBalance }
});

// Create new order in orders database
await this.ordersPrisma.order.create({
  data: orderData
});
```

## Benefits

1. **Separation of Concerns**: Core user data separate from trading data
2. **Performance**: Each database can be optimized for its specific use case
3. **Scalability**: Can scale databases independently based on load
4. **Maintenance**: Easier to backup and maintain separate logical domains

## Important Notes

- Both services are automatically injected globally via the `PrismaModule`
- Each service manages its own database connection lifecycle
- Cross-database operations should be handled carefully (consider transactions if needed)
- Both databases should use the same Prisma schema structure but can have different data