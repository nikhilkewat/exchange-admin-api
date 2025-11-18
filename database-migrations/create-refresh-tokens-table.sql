-- Create RefreshTokens table for JWT refresh token management
-- This table stores refresh tokens with expiration and revocation support

CREATE TABLE "RefreshTokens" (
    "id" TEXT NOT NULL DEFAULT uuid_generate_v4(),
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isRevoked" BOOLEAN NOT NULL DEFAULT false,
    "deviceId" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,

    CONSTRAINT "RefreshTokens_pkey" PRIMARY KEY ("id")
);

-- Create unique index on token for fast lookups
CREATE UNIQUE INDEX "RefreshTokens_token_key" ON "RefreshTokens"("token");

-- Create index on userId for efficient user-based queries
CREATE INDEX "RefreshTokens_userId_idx" ON "RefreshTokens"("userId");

-- Create index on expiresAt for efficient cleanup operations
CREATE INDEX "RefreshTokens_expiresAt_idx" ON "RefreshTokens"("expiresAt");

-- Add foreign key constraint to Users table with CASCADE delete
ALTER TABLE "RefreshTokens" ADD CONSTRAINT "RefreshTokens_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Optional: Add comment to the table for documentation
COMMENT ON TABLE "RefreshTokens" IS 'Stores JWT refresh tokens for user authentication with expiration and revocation support';
COMMENT ON COLUMN "RefreshTokens"."token" IS 'Cryptographically secure refresh token (32 bytes hex)';
COMMENT ON COLUMN "RefreshTokens"."expiresAt" IS 'Token expiration timestamp';
COMMENT ON COLUMN "RefreshTokens"."isRevoked" IS 'Whether the token has been manually revoked';
COMMENT ON COLUMN "RefreshTokens"."deviceId" IS 'Optional device identifier for token tracking';
COMMENT ON COLUMN "RefreshTokens"."ipAddress" IS 'IP address where token was issued';
COMMENT ON COLUMN "RefreshTokens"."userAgent" IS 'User agent string for device identification';