-- Create transaction_logs table
CREATE TABLE "transaction_logs" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "userId" UUID NOT NULL,
    "sourceWalletId" UUID,
    "destinationWalletId" UUID,
    "amount" DECIMAL(20,8) NOT NULL,
    "currency" VARCHAR(10) NOT NULL,
    "transactionType" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "fee" DECIMAL(20,8),
    "referenceId" VARCHAR(255),
    "description" TEXT,
    "ipAddress" VARCHAR(45),
    "userAgent" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX "idx_transaction_logs_created_at" ON "transaction_logs"("created_at");
CREATE INDEX "idx_transaction_logs_reference_id" ON "transaction_logs"("referenceId");
CREATE INDEX "idx_transaction_logs_status" ON "transaction_logs"("status");
CREATE INDEX "idx_transaction_logs_transaction_type" ON "transaction_logs"("transactionType");
CREATE INDEX "idx_transaction_logs_user_id" ON "transaction_logs"("userId");

-- Add comment to indicate this is for transaction logging
COMMENT ON TABLE "transaction_logs" IS 'Table for storing detailed transaction logs for audit and analytics purposes';