import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
// Import Coins components
import { CoinsService } from './services/coins.service';
import { CoinsController } from './controllers/coins.controller';
// Import Chain components
import { ChainService } from './services/chain.service';
import { ChainController } from './controllers/chain.controller';
// Import CoinChains components
import { CoinChainsService } from './services/coin-chains.service';
import { CoinChainsController } from './controllers/coin-chains.controller';
// Import Tier components
import { TierService } from './services/tier.service';
import { TierController } from './controllers/tier.controller';
// Import AuthModule for RolesGuard and RoleValidationService
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [
    CoinsController, // Add Coins controller
    ChainController, // Add Chain controller
    CoinChainsController, // Add CoinChains controller
    TierController, // Add Tier controller
  ],
  providers: [
    // Remove PrismaService from providers since it's a global singleton
    CoinsService, // Add Coins service
    ChainService, // Add Chain service
    CoinChainsService, // Add CoinChains service
    TierService, // Add Tier service
  ],
  exports: [
    CoinsService, // Export Coins service
    ChainService, // Export Chain service
    CoinChainsService, // Export CoinChains service
    TierService, // Export Tier service
  ],
})
export class AssetManagementModule {}