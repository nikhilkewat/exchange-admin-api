# Database Migration Guide for Refresh Tokens

## Overview
Instead of using Prisma migrations, you'll run SQL queries directly on your PostgreSQL database and then use `prisma db pull` to sync the schema.

## Step-by-Step Migration Process

### 1. Execute SQL Migration
Run the following SQL query on your PostgreSQL database:

```sql
-- Create RefreshTokens table for JWT refresh token management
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

-- Create indexes for performance
CREATE UNIQUE INDEX "RefreshTokens_token_key" ON "RefreshTokens"("token");
CREATE INDEX "RefreshTokens_userId_idx" ON "RefreshTokens"("userId");
CREATE INDEX "RefreshTokens_expiresAt_idx" ON "RefreshTokens"("expiresAt");

-- Add foreign key constraint
ALTER TABLE "RefreshTokens" ADD CONSTRAINT "RefreshTokens_userId_fkey" 
    FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

### 2. Sync Prisma Schema
After running the SQL, sync your Prisma schema:

```bash
npx prisma db pull
npx prisma generate
```

### 3. Verify Schema Update
Your Prisma schema should now include:

```prisma
model RefreshTokens {
  id        String   @id @default(dbgenerated("uuid_generate_v4()"))
  token     String   @unique
  userId    String
  expiresAt DateTime
  createdAt DateTime @default(now())
  updatedAt DateTime?
  isRevoked Boolean  @default(false)
  deviceId  String?
  ipAddress String?
  userAgent String?
  Users     Users    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
}

model Users {
  // ... existing fields ...
  RefreshTokens RefreshTokens[]
  // ... existing relations ...
}
```

## Alternative: Using Database Management Tool

If you prefer using a database management tool (like pgAdmin, DBeaver, or similar):

1. **Connect to your PostgreSQL database**
2. **Execute the SQL from the file**: `database-migrations/create-refresh-tokens-table.sql`
3. **Run the Prisma sync commands**:
   ```bash
   npx prisma db pull
   npx prisma generate
   ```

## Verification Queries

After migration, you can verify the table was created correctly:

```sql
-- Check if table exists
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name = 'RefreshTokens';

-- Check table structure
\d "RefreshTokens"

-- Check indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'RefreshTokens';

-- Check foreign key constraints
SELECT conname, conrelid::regclass, confrelid::regclass
FROM pg_constraint 
WHERE contype = 'f' AND conrelid = 'RefreshTokens'::regclass;
```

## Table Schema Details

### Columns:
- **id**: Primary key (UUID)
- **token**: Unique refresh token (32-byte hex string)
- **userId**: Foreign key to Users table
- **expiresAt**: Token expiration timestamp
- **createdAt**: Token creation timestamp
- **updatedAt**: Last update timestamp (nullable)
- **isRevoked**: Manual revocation flag
- **deviceId**: Optional device identifier
- **ipAddress**: IP where token was issued
- **userAgent**: Browser/client user agent

### Indexes:
- **Primary Key**: `id`
- **Unique Index**: `token` (for fast token lookups)
- **Index**: `userId` (for user-based queries)
- **Index**: `expiresAt` (for cleanup operations)

### Constraints:
- **Foreign Key**: `userId` → `Users.id` with CASCADE delete
- **Not Null**: `id`, `token`, `userId`, `expiresAt`, `createdAt`, `isRevoked`

## Rollback (if needed)

If you need to rollback this migration:

```sql
-- Drop the table (this will also drop all indexes and constraints)
DROP TABLE IF EXISTS "RefreshTokens";

-- Then sync Prisma
-- npx prisma db pull
-- npx prisma generate
```

## Post-Migration Steps

1. **Verify Application Builds**:
   ```bash
   npm run build
   ```

2. **Test Database Connection**:
   ```bash
   npx prisma studio
   ```

3. **Start Application**:
   ```bash
   npm run start:dev
   ```

4. **Test Refresh Token Endpoints**:
   After starting the application, test the new endpoints:
   - POST `/auth/refresh`
   - POST `/auth/logout`

## Important Notes

- **Backup First**: Always backup your database before running migrations
- **Test Environment**: Test this migration in a development environment first
- **Dependencies**: Ensure your application code is updated to use the new refresh token functionality
- **Environment Variables**: Update your `.env` with the new token expiration settings:
  ```env
  JWT_EXPIRES_IN="15m"
  REFRESH_TOKEN_EXPIRES_IN="7d"
  ```

The SQL migration is now ready to execute. After running it and syncing with Prisma, your refresh token system will be fully operational with consistent response formats across all authentication methods.