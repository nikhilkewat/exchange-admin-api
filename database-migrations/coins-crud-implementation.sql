-- Coins CRUD Implementation
-- This SQL file documents the implementation of CRUD operations for Coins in the exchange admin API

/*
 * The Coins model already exists in the Prisma schema, so no database schema changes are required.
 * 
 * What was implemented:
 * 1. Created DTOs for Coins (coins.dto.ts)
 * 2. Created Coins service with CRUD operations (coins.service.ts)
 * 3. Created Coins controller with REST endpoints (coins.controller.ts)
 * 4. Updated financial-analytics module to include Coins components
 * 5. Created documentation for Coins API (COINS.md)
 * 6. Created unit tests for Coins service and controller
 *
 * The Coins model in Prisma schema includes:
 * - id: String @id
 * - name: String?
 * - symbol: String?
 * - priceUsd: String?
 * - percentChange24h: String?
 * - percentChange1h: String?
 * - percentChange7d: String?
 * - priceBtc: String?
 * - volume24: String?
 * - marketCapUsd: String?
 * - rank: Int?
 * - isVisible: Boolean? @default(true)
 * - blockchainKey: String?
 * - chain: String?
 * - contractAddress: String?
 * - depositFee: Float?
 * - minDepositAmount: Float?
 * - minWithdrawAmount: Float?
 * - precision: Int? @default(8)
 * - withdrawFee: Float?
 * - And several other fields related to wallet addresses, fees, etc.
 * - createdAt: DateTime @default(now())
 * - updatedAt: DateTime?
 * - deletedAt: DateTime?
 */

-- No actual SQL migrations needed as the table already exists
-- This file is for documentation purposes only