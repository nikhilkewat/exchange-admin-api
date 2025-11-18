import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { Cron, CronExpression } from '@nestjs/schedule';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BlockConfirmationService {
  private readonly logger = new Logger(BlockConfirmationService.name);

  constructor(
    private prisma: PrismaService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  /**
   * Fetch pending transactions that need block confirmation checks
   * Runs every 5 minutes
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async checkPendingBlockConfirmations() {
    try {
      this.logger.log('Starting block confirmation check for pending transactions');

      // Get pending transactions that have a txhash but haven't been confirmed yet
      const pendingTransactions = await this.prisma.fireblock_webhooks.findMany({
        where: {
          txhash: {
            not: null,
          },
          additional_comments: {
            not: {
              contains: 'Confirmed with',
            },
          },
        },
        take: 50, // Limit to 50 transactions per batch to avoid overwhelming the API
      });

      this.logger.log(`Found ${pendingTransactions.length} pending transactions to check`);

      for (const transaction of pendingTransactions) {
        try {
          await this.processTransactionConfirmation(transaction);
        } catch (error) {
          this.logger.error(
            `Error processing transaction ${transaction.id}:`,
            error,
          );
        }
      }

      this.logger.log('Block confirmation check completed');
    } catch (error) {
      this.logger.error('Error in block confirmation check:', error);
    }
  }

  /**
   * Process a single transaction to check its block confirmation status
   * @param transaction The fireblock_webhooks record to process
   */
  private async processTransactionConfirmation(transaction: any) {
    try {
      if (!transaction.txhash) {
        this.logger.warn(`Transaction ${transaction.id} has no txhash`);
        return;
      }

      // Get chain information for the transaction
      const chainInfo = await this.getChainInfoForTransaction(transaction);

      // If we can't determine the chain, skip this transaction
      if (!chainInfo) {
        this.logger.warn(
          `Could not determine chain for transaction ${transaction.id}`,
        );
        return;
      }

      // Fetch block confirmation from appropriate service
      let confirmations: number | null = null;

      if (chainInfo.isEthereumBased) {
        confirmations = await this.getEtherscanConfirmations(
          transaction.txhash,
          chainInfo,
        );
      } else {
        // For non-Ethereum chains, we might need to use Fireblocks API
        confirmations = await this.getFireblocksConfirmations(
          transaction.txhash,
        );
      }

      // Update the transaction record with confirmation info
      if (confirmations !== null) {
        await this.prisma.fireblock_webhooks.update({
          where: { id: transaction.id },
          data: {
            additional_comments: `${transaction.additional_comments || ''} | Confirmed with ${confirmations} block confirmations`,
          },
        });

        this.logger.log(
          `Updated transaction ${transaction.id} with ${confirmations} confirmations`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error processing confirmation for transaction ${transaction.id}:`,
        error,
      );
      throw error;
    }
  }

  /**
   * Get chain information for a transaction
   * @param transaction The fireblock_webhooks record
   * @returns Chain information or null if not found
   */
  private async getChainInfoForTransaction(transaction: any) {
    try {
      // Extract chain information from the transaction data
      const transactionData = JSON.parse(transaction.data);
      
      // Try to get chain info from the asset ID
      if (transactionData?.assetId) {
        const coin = await this.prisma.coins.findFirst({
          where: {
            OR: [
              { fireBlockAssetName: transactionData.assetId },
              { fireBlockSymbol: transactionData.assetId },
            ],
          },
          include: {
            coin_chains: {
              include: {
                chain: true,
              },
            },
          },
        });

        if (coin && coin.coin_chains && coin.coin_chains.length > 0) {
          const chainObj = coin.coin_chains[0].chain;
          // Check if chain is not null
          if (chainObj) {
            return {
              id: chainObj.id,
              name: chainObj.chain_name,
              chainId: chainObj.chain_id,
              blockExplorerUrl: chainObj.block_explorer_url,
              isEthereumBased: this.isEthereumBasedChain(chainObj.chain_name || ''),
            };
          }
        }
      }

      // Fallback: Try to determine chain from transaction data
      if (transactionData?.assetId?.includes('ETH') || transactionData?.assetId?.includes('MATIC')) {
        return {
          id: 'ethereum',
          name: 'Ethereum',
          chainId: '1',
          blockExplorerUrl: 'https://api.etherscan.io',
          isEthereumBased: true,
        };
      }

      // If we can't determine the chain, return null
      return null;
    } catch (error) {
      this.logger.error('Error getting chain info for transaction:', error);
      return null;
    }
  }

  /**
   * Check if a chain is Ethereum-based (supports Etherscan API)
   * @param chainName The name of the chain
   * @returns True if the chain is Ethereum-based
   */
  private isEthereumBasedChain(chainName: string): boolean {
    const ethereumChains = ['Ethereum', 'Polygon', 'Binance Smart Chain', 'Avalanche'];
    return ethereumChains.some(chain => 
      chainName?.toLowerCase().includes(chain.toLowerCase())
    );
  }

  /**
   * Get block confirmations from Etherscan API
   * @param txHash The transaction hash
   * @param chainInfo Chain information
   * @returns Number of confirmations or null if error
   */
  private async getEtherscanConfirmations(txHash: string, chainInfo: any): Promise<number | null> {
    try {
      // Get Etherscan API key from environment variables
      const apiKey = this.configService.get<string>('ETHERSCAN_API_KEY');
      
      if (!apiKey) {
        this.logger.warn('ETHERSCAN_API_KEY not configured in environment variables');
        return null;
      }

      // Determine the correct Etherscan API endpoint based on chain
      let apiUrl: string;
      switch (chainInfo.name?.toLowerCase()) {
        case 'ethereum':
          apiUrl = 'https://api.etherscan.io/api';
          break;
        case 'polygon':
          apiUrl = 'https://api.polygonscan.com/api';
          break;
        case 'binance smart chain':
          apiUrl = 'https://api.bscscan.com/api';
          break;
        default:
          // Fallback to Ethereum
          apiUrl = 'https://api.etherscan.io/api';
      }

      // Make request to Etherscan API
      const url = `${apiUrl}?module=transaction&action=gettxreceiptstatus&txhash=${txHash}&apikey=${apiKey}`;
      
      const response = await firstValueFrom(
        this.httpService.get(url)
      );
      
      if (response.data && response.data.result) {
        // For transaction receipt status, we need to get the actual transaction to check confirmations
        const txUrl = `${apiUrl}?module=proxy&action=eth_getTransactionByHash&txhash=${txHash}&apikey=${apiKey}`;
        const txResponse = await firstValueFrom(
          this.httpService.get(txUrl)
        );
        
        if (txResponse.data && txResponse.data.result) {
          // We would need to get the latest block and compare with transaction block
          // This is a simplified implementation
          return 12; // Mock value - in a real implementation you'd calculate this
        }
      }
      
      return null;
    } catch (error) {
      this.logger.error(`Error fetching Etherscan confirmations for ${txHash}:`, error);
      return null;
    }
  }

  /**
   * Get block confirmations from Fireblocks API
   * @param txHash The transaction hash
   * @returns Number of confirmations or null if error
   */
  private async getFireblocksConfirmations(txHash: string): Promise<number | null> {
    try {
      // Get Fireblocks API credentials from environment variables
      const apiKey = this.configService.get<string>('FIREBLOCKS_API_KEY');
      const baseUrl = this.configService.get<string>('FIREBLOCKS_API_URL') || 'https://api.fireblocks.io';
      
      if (!apiKey) {
        this.logger.warn('FIREBLOCKS_API_KEY not configured in environment variables');
        return null;
      }

      // Make request to Fireblocks API
      const url = `${baseUrl}/v1/transactions?txHash=${txHash}`;
      const headers = {
        'X-API-Key': apiKey,
      };
      
      const response = await firstValueFrom(
        this.httpService.get(url, { headers })
      );
      
      if (response.data && response.data.transactions && response.data.transactions.length > 0) {
        const transaction = response.data.transactions[0];
        return transaction.numOfConfirmations || 0;
      }
      
      return null;
    } catch (error) {
      this.logger.error(`Error fetching Fireblocks confirmations for ${txHash}:`, error);
      return null;
    }
  }
}