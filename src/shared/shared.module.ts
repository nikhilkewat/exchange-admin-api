import { Module } from '@nestjs/common';
import { BlockchainExplorerService } from './services/blockchain-explorer.service';

@Module({
  providers: [BlockchainExplorerService],
  exports: [BlockchainExplorerService],
})
export class SharedModule {}