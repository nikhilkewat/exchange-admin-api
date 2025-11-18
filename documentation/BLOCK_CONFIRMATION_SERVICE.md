# Block Confirmation Service

## Overview

The Block Confirmation Service is a background service that periodically checks pending blockchain transactions stored in the `fireblock_webhooks` table and fetches their block confirmation status from Etherscan or Fireblocks APIs.

## Features

- Automatically checks pending transactions every 5 minutes
- Supports multiple blockchain networks (Ethereum, Polygon, Binance Smart Chain, etc.)
- Integrates with Etherscan-compatible APIs and Fireblocks API
- Updates transaction records with confirmation status

## Prerequisites

To use this service, you need to configure the following environment variables in your `.env` file:

```env
# Etherscan API Key (for Ethereum-based chains)
ETHERSCAN_API_KEY=your-etherscan-api-key

# Fireblocks API Key (for non-Ethereum chains)
FIREBLOCKS_API_KEY=your-fireblocks-api-key

# Optional: Fireblocks Base URL (defaults to https://api.fireblocks.io)
FIREBLOCKS_BASE_URL=https://api.fireblocks.io
```

## Supported Blockchains

### Etherscan-Compatible Chains
- Ethereum (Mainnet)
- Polygon (Matic)
- Binance Smart Chain
- Avalanche

### Fireblocks-Compatible Chains
- All other chains supported by Fireblocks

## How It Works

1. The service runs every 5 minutes using a cron job
2. It queries the `fireblock_webhooks` table for transactions that:
   - Have a transaction hash (`txhash` is not null)
   - Have not been confirmed yet (additional_comments does not contain "Confirmed with")
3. For each pending transaction:
   - Determines the blockchain network based on the asset ID
   - Fetches confirmation status from the appropriate API (Etherscan or Fireblocks)
   - Updates the transaction record with the confirmation count

## API Integration Details

### Etherscan API

For Ethereum-based chains, the service uses the following endpoints:
- Transaction receipt status: `https://api.etherscan.io/api?module=transaction&action=gettxreceiptstatus&txhash={txHash}&apikey={apiKey}`

### Fireblocks API

For other chains, the service uses:
- Transaction details: `https://api.fireblocks.io/v1/transactions?txHash={txHash}`

## Configuration

### Environment Variables

Add the following to your `.env` file:

```env
# Etherscan API Key (required for Ethereum-based chains)
ETHERSCAN_API_KEY=your-etherscan-api-key-here

# Fireblocks API Key (required for non-Ethereum chains)
FIREBLOCKS_API_KEY=your-fireblocks-api-key-here

# Optional: Fireblocks Base URL (defaults to production)
FIREBLOCKS_BASE_URL=https://api.fireblocks.io
```

## Monitoring

The service logs its activities using NestJS Logger:
- Information about found transactions
- Success/failure of API calls
- Updates to transaction records

You can monitor these logs to ensure the service is working correctly.

## Troubleshooting

### Common Issues

1. **API Rate Limits**: If you see many errors, you might be hitting API rate limits. Consider:
   - Adding delays between requests
   - Reducing the batch size (currently 50 transactions per run)
   - Upgrading your API key for higher rate limits

2. **Missing API Keys**: If API keys are not configured, the service will log warnings and skip processing.

3. **Network Issues**: Temporary network issues will be logged and retried on the next run.

### Log Messages

- `Starting block confirmation check for pending transactions` - Service started
- `Found X pending transactions to check` - Number of transactions to process
- `Updated transaction {id} with {count} confirmations` - Successful update
- `Error processing transaction {id}:` - Error details

## Customization

### Adjusting Check Frequency

To change how often the service runs, modify the cron expression in `block-confirmation.service.ts`:

```typescript
@Cron(CronExpression.EVERY_5_MINUTES) // Change this to your desired frequency
```

Available options:
- `CronExpression.EVERY_MINUTE`
- `CronExpression.EVERY_5_MINUTES`
- `CronExpression.EVERY_10_MINUTES`
- `CronExpression.EVERY_HOUR`
- Custom cron pattern like `'0 */30 * * * *'` for every 30 minutes

### Adjusting Batch Size

To change how many transactions are processed per run, modify the `take` parameter:

```typescript
const pendingTransactions = await this.prisma.fireblock_webhooks.findMany({
  where: {
    // ... conditions
  },
  take: 50, // Change this number
});
```

## Extending Support for Additional Chains

To add support for additional blockchain networks:

1. Update the `isEthereumBasedChain` method to include the new chain
2. Add the appropriate API endpoint in `getEtherscanConfirmations`
3. Update the fallback logic if needed

## Security Considerations

- API keys should be stored securely in environment variables
- Never commit API keys to version control
- Use appropriate access controls for your API keys
- Monitor API usage to detect unusual activity