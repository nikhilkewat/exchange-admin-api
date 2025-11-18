# Withdrawal Approval System

## Overview

The Withdrawal Approval System is a feature that allows Finance Managers to review and process pending withdrawals. The system provides endpoints for reviewing pending withdrawals and either "Approving" or "Rejecting" them. Approval triggers an API call to Fireblocks to process the transaction.

**Note**: The current implementation is based on the existing database schema. A future enhancement will add automatic queuing of high-value or high-risk withdrawals for manual review.

## Features

- Manual review of pending withdrawals by Finance Managers
- REST API endpoints for Finance Managers to review and process pending withdrawals
- Integration with Fireblocks API for processing approved withdrawals
- Comprehensive logging and audit trail

## How It Works

### 1. Review Process

Finance Managers can:
- View all pending withdrawals
- Review withdrawal details including amount, destination, user information, and risk factors
- Approve or reject withdrawals

### 2. Approval Actions

- **Approve**: Updates the withdrawal status to `PROCESSING` and triggers the Fireblocks API to process the transaction
- **Reject**: Updates the withdrawal status to `REJECTED` and cancels the transaction

## API Endpoints

### Get Pending Withdrawals
```
GET /financial-analytics/withdrawal-approval/pending
```
Retrieves all pending withdrawals.

### Process Withdrawal (Generic)
```
POST /financial-analytics/withdrawal-approval/process/:id
```
Process a pending withdrawal with a specific action (approve/reject) and optional comment.

### Approve Withdrawal
```
POST /financial-analytics/withdrawal-approval/approve/:id
```
Approve a pending withdrawal and trigger Fireblocks processing.

### Reject Withdrawal
```
POST /financial-analytics/withdrawal-approval/reject/:id
```
Reject a pending withdrawal.

## Configuration

### Environment Variables

Add the following to your `.env` file:

```env
# Fireblocks API Key for processing approved withdrawals
FIREBLOCKS_API_KEY=your-fireblocks-api-key-here

# Optional: Fireblocks Base URL (defaults to production)
FIREBLOCKS_BASE_URL=https://api.fireblocks.io

# High-value withdrawal threshold in USD (default: 10000)
HIGH_VALUE_WITHDRAWAL_THRESHOLD=10000
```

## Integration with Fireblocks

When a withdrawal is approved, the system makes a POST request to the Fireblocks API endpoint:
```
POST https://api.fireblocks.io/v1/transactions
```

The request includes:
- `assetId`: The cryptocurrency asset identifier
- `amount`: The withdrawal amount
- `destination`: The destination address

## Future Enhancements

### Automatic Queuing
The system will be enhanced to automatically queue high-value or high-risk withdrawals for manual review:
- **High-Value Transactions**: Withdrawals that exceed the configured USD threshold (default: $10,000)
- **High-Risk Users**: Withdrawals initiated by users flagged as high-risk, blocked, or suspended

This enhancement will require:
1. Database schema migration to add `approval_required`, `is_approved`, and `additional_comments` fields to the `withdraws` table
2. Regeneration of the Prisma client
3. Update of the service implementation to use the new fields

## Security Considerations

- Only users with the appropriate permissions can access the approval endpoints
- All actions are logged with timestamps and user identifiers
- API keys are stored securely in environment variables
- Withdrawal processing requires explicit approval before Fireblocks API calls

## Error Handling

The system includes comprehensive error handling:
- Network errors when calling Fireblocks API
- Invalid withdrawal states
- Missing or malformed data
- Authentication and authorization failures

All errors are logged with detailed information for troubleshooting.