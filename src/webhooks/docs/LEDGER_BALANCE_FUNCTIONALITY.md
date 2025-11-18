# Ledger Balance Functionality

## Overview
This document describes the new functionality added to the WebhooksService to create ledger balance entries in the "ledger_balance" table.

## New Function

### createLedgerBalance
```typescript
async createLedgerBalance(createLedgerBalanceDto: CreateLedgerBalanceDto): Promise<any>
```

This function creates a new entry in the ledger_balance table with the provided data.

#### Parameters
- `createLedgerBalanceDto`: An object containing the data for the ledger balance entry
  - `operation` (optional): The operation type (string)
  - `amount` (optional): The amount (number)
  - `userId` (optional): The user ID (string)
  - `fee` (optional): The fee (number)
  - `gasFee` (optional): The gas fee (number)
  - `commission` (optional): The commission (number)
  - `userBalance` (optional): The user balance (number)
  - `coinId` (optional): The coin ID (string)

#### Returns
A Promise that resolves to the created ledger balance entry with the following properties:
- `id`: The unique identifier (string)
- `operation`: The operation type (string)
- `amount`: The amount (number)
- `userId`: The user ID (string)
- `fee`: The fee (number)
- `gasFee`: The gas fee (number)
- `commission`: The commission (number)
- `userBalance`: The user balance (number)
- `coinId`: The coin ID (string)
- `createdAt`: The creation timestamp (Date)

#### Error Handling
The function includes comprehensive error handling with logging:
- Logs the input data before creating the entry
- Logs success with the created entry's ID
- Logs errors with details for troubleshooting
- Throws descriptive error messages

## New DTOs

### CreateLedgerBalanceDto
Used for input validation when creating a ledger balance entry.

### LedgerBalanceDto
Used for output data structure when returning a ledger balance entry.

## Usage Example
```typescript
const ledgerBalanceData = {
  operation: "DEPOSIT",
  amount: 100.50,
  userId: "user-123",
  fee: 0.50,
  gasFee: 0.10,
  commission: 0.20,
  userBalance: 1000.00,
  coinId: "coin-456"
};

const result = await webhooksService.createLedgerBalance(ledgerBalanceData);
```

## Database Schema
The ledger_balance table has the following structure:
- `id`: String (Primary Key)
- `operation`: String (Optional)
- `amount`: Float (Optional)
- `user_id`: String (Optional)
- `fee`: Float (Optional)
- `gas_fee`: Float (Optional)
- `commission`: Float (Optional)
- `user_balance`: Float (Optional)
- `coin_id`: String (Optional)
- `created_at`: DateTime (Optional, defaults to now())

## Benefits
1. **Type Safety**: Uses DTOs with validation decorators
2. **Error Handling**: Comprehensive error handling with descriptive messages
3. **Logging**: Detailed logging for monitoring and debugging
4. **Consistency**: Follows the same patterns as other functions in the service
5. **Extensibility**: Easy to extend with additional fields or functionality