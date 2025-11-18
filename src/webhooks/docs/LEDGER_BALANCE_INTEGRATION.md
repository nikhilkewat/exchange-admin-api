# Ledger Balance Integration with Deposits and Withdrawals

## Overview
This document describes how ledger balance entries are now automatically created when deposits and withdrawals are completed in the system.

## Integration Points

### 1. Deposit Completion
When a deposit is marked as COMPLETED, a ledger balance entry is automatically created with the following data:
- **operation**: "DEPOSIT"
- **amount**: The deposit amount
- **userId**: The ID of the user making the deposit
- **fee**: The transaction fee (from transactionData)
- **userBalance**: The updated user balance after the deposit
- **coinId**: The ID of the coin being deposited

### 2. Withdrawal Completion
When a withdrawal is marked as COMPLETED, a ledger balance entry is automatically created with the following data:
- **operation**: "WITHDRAW"
- **amount**: The withdrawal amount
- **userId**: The ID of the user making the withdrawal
- **fee**: The transaction fee (currently set to 0, but can be enhanced)
- **userBalance**: The updated user balance after the withdrawal
- **coinId**: The ID of the coin being withdrawn

## Code Changes

### Deposit Completion (in processDepositStatusUpdate)
```typescript
if (state === WithdrawState.COMPLETED) {
  await this.updateUserWallet({ userWallet, amount })
  await this.createUserWalletTransaction(userWallet.id, amount, amount, true, "DEPOSIT", deposit.id)
  
  // Add ledger balance entry for completed deposit
  await this.createLedgerBalance({
    operation: "DEPOSIT",
    amount: amount,
    userId: userWallet.userId,
    fee: transactionData.fee || 0,
    userBalance: userWallet.maxBalance + amount,
    coinId: userWallet.coinId,
  })
}
```

### Withdrawal Completion (in processWithdrawalStatusUpdate)
```typescript
if (mappedState === WithdrawState.COMPLETED) {
  // ... existing withdrawal processing code ...
  
  // Add ledger balance entry for completed withdrawal
  await this.createLedgerBalance({
    operation: "WITHDRAW",
    amount: transactionData.amount,
    userId: userWallet?.userId,
    fee: 0, // You might want to calculate this properly
    userBalance: userWallet?.maxBalance! - transactionData.amount,
    coinId: userWallet?.coinId,
  });
}
```

## Data Flow

1. **Deposit Completion Flow**:
   - Fireblocks webhook triggers deposit status update
   - System updates deposit record to COMPLETED state
   - User wallet balance is updated
   - Wallet transaction is created
   - Ledger balance entry is created with deposit details

2. **Withdrawal Completion Flow**:
   - Fireblocks webhook triggers withdrawal status update
   - System updates withdrawal record to COMPLETED state
   - User wallet balance is updated
   - Wallet transaction is created
   - Ledger balance entry is created with withdrawal details

## Benefits

1. **Automated Tracking**: Ledger balance entries are automatically created without manual intervention
2. **Consistency**: All completed financial transactions are recorded in the ledger
3. **Audit Trail**: Complete audit trail of all deposit and withdrawal activities
4. **Real-time Updates**: Ledger entries are created immediately when transactions complete
5. **Data Integrity**: All relevant financial data is captured (amounts, fees, balances)

## Future Enhancements

1. **Fee Calculation**: Improve fee calculation for withdrawals
2. **Gas Fee Tracking**: Add gas fee tracking for blockchain transactions
3. **Commission Tracking**: Add commission data where applicable
4. **Enhanced Error Handling**: Add more robust error handling for ledger entry creation
5. **Batch Processing**: Implement batch processing for high-volume scenarios