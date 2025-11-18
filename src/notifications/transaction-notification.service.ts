import { Injectable, Logger } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { SesEmailService } from './ses-email.service';
import { PushNotificationService } from './push-notification.service';

@Injectable()
export class TransactionNotificationService {
  private readonly logger = new Logger(TransactionNotificationService.name);
  private templateCache: Map<string, string> = new Map();

  constructor(
    private readonly sesEmailService: SesEmailService,
    private readonly pushNotificationService: PushNotificationService,
  ) {}

  /**
   * Get chain information based on asset symbol
   * @param asset The asset symbol (e.g., BTC, ETH, USDT)
   * @returns Chain information
   */
  private getChainInfoForAsset(asset: string): { chainName: string; chainId: string; isTestnet: boolean } {
    // Check if we're running in testnet mode from environment variable
    const isTestnetEnv = process.env.IS_TESTNET === 'true';
    
    // This is a simplified mapping - in a real implementation, you would
    // query the database to get the actual chain information for the asset
    const assetToChainMap: { [key: string]: { chainName: string; chainId: string; isTestnet: boolean } } = {
      'BTC': { chainName: 'Bitcoin', chainId: '0', isTestnet: isTestnetEnv },
      'ETH': { chainName: 'Ethereum', chainId: '1', isTestnet: isTestnetEnv },
      'USDT': { chainName: 'Ethereum', chainId: '1', isTestnet: isTestnetEnv },
      'USDC': { chainName: 'Ethereum', chainId: '1', isTestnet: isTestnetEnv },
      'BNB': { chainName: 'Binance Smart Chain', chainId: '56', isTestnet: isTestnetEnv },
      'MATIC': { chainName: 'Polygon', chainId: '137', isTestnet: isTestnetEnv },
      'SOL': { chainName: 'Solana', chainId: '900', isTestnet: isTestnetEnv },
      'AVAX': { chainName: 'Avalanche', chainId: '43114', isTestnet: isTestnetEnv },
      'DOT': { chainName: 'Polkadot', chainId: '901', isTestnet: isTestnetEnv },
      'ADA': { chainName: 'Cardano', chainId: '902', isTestnet: isTestnetEnv },
    };

    // Default to Ethereum if asset not found
    return assetToChainMap[asset] || { chainName: 'Ethereum', chainId: '1', isTestnet: isTestnetEnv };
  }

  /**
   * Get chain explorer URL for a transaction hash
   * @param chainName The name of the blockchain
   * @param chainId The chain ID
   * @param isTestnet Whether the chain is a testnet
   * @param transactionHash The transaction hash
   * @returns The explorer URL for the transaction
   */
  private getChainExplorerUrl(
    chainName: string,
    chainId: string,
    isTestnet: boolean,
    transactionHash: string
  ): string {
    // Default URLs for common chains
    const explorerUrls: { [key: string]: { mainnet: string; testnet: string } } = {
      'Ethereum': {
        mainnet: 'https://etherscan.io/tx/',
        testnet: 'https://sepolia.etherscan.io/tx/'
      },
      'Bitcoin': {
        mainnet: 'https://blockstream.info/tx/',
        testnet: 'https://blockstream.info/testnet/tx/'
      },
      'Polygon': {
        mainnet: 'https://polygonscan.com/tx/',
        testnet: 'https://mumbai.polygonscan.com/tx/'
      },
      'Binance Smart Chain': {
        mainnet: 'https://bscscan.com/tx/',
        testnet: 'https://testnet.bscscan.com/tx/'
      },
      'Avalanche': {
        mainnet: 'https://snowtrace.io/tx/',
        testnet: 'https://testnet.snowtrace.io/tx/'
      },
      'Arbitrum': {
        mainnet: 'https://arbiscan.io/tx/',
        testnet: 'https://sepolia.arbiscan.io/tx/'
      },
      'Optimism': {
        mainnet: 'https://optimistic.etherscan.io/tx/',
        testnet: 'https://sepolia-optimism.etherscan.io/tx/'
      },
      'Base': {
        mainnet: 'https://basescan.org/tx/',
        testnet: 'https://sepolia.basescan.org/tx/'
      },
      'Solana': {
        mainnet: 'https://solscan.io/tx/',
        testnet: 'https://solscan.io/tx/?cluster=devnet'
      }
    };

    // Check if we have a predefined explorer URL for this chain
    const chainKey = Object.keys(explorerUrls).find(key => 
      chainName.toLowerCase().includes(key.toLowerCase())
    );

    if (chainKey) {
      const urls = explorerUrls[chainKey];
      return (isTestnet ? urls.testnet : urls.mainnet) + transactionHash;
    }

    // Fallback: try to construct URL based on chain name
    const normalizedChainName = chainName.toLowerCase().replace(/\s+/g, '');
    if (normalizedChainName.includes('ethereum') || normalizedChainName.includes('eth')) {
      return (isTestnet ? 'https://sepolia.etherscan.io/tx/' : 'https://etherscan.io/tx/') + transactionHash;
    }

    // If all else fails, return a generic URL with the chain information
    return `https://explorer.${normalizedChainName}.com/tx/${transactionHash}`;
  }

  /**
   * Send transaction success notification (both email and push)
   * @param userId User ID to notify
   * @param userEmail User's email address
   * @param transactionData Transaction details
   */
  async sendTransactionSuccessNotification(
    userId: string,
    userEmail: string,
    transactionData: {
      type: 'DEPOSIT' | 'WITHDRAW';
      amount: number;
      asset: string;
      transactionId: string;
      fee?: number;
      balance: number;
      userName: string;
      transactionHash?: string;
    },
  ): Promise<void> {
    try {
      // Send push notification
      await this.sendPushNotification(userId, transactionData);
      
      // Send email notification
      await this.sendEmailNotification(userEmail, transactionData);
      
      this.logger.log(`Transaction success notification sent for user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to send transaction success notification for user ${userId}`, error);
    }
  }

  /**
   * Send push notification for transaction
   */
  private async sendPushNotification(
    userId: string,
    transactionData: {
      type: 'DEPOSIT' | 'WITHDRAW';
      amount: number;
      asset: string;
      transactionId: string;
      fee?: number;
      balance: number;
      userName: string;
    },
  ): Promise<void> {
    try {
      const title = transactionData.type === 'DEPOSIT' ? 'Deposit Successful' : 'Withdrawal Successful';
      const body = `Your ${transactionData.type.toLowerCase()} of ${transactionData.amount} ${transactionData.asset} has been successfully processed.`;

      await this.pushNotificationService.sendNotificationToUser(
        userId,
        title,
        body,
        {
          type: transactionData.type,
          amount: transactionData.amount.toString(),
          asset: transactionData.asset,
          transactionId: transactionData.transactionId,
        },
      );

      this.logger.log(`${transactionData.type} push notification sent to user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to send ${transactionData.type.toLowerCase()} push notification to user ${userId}`, error);
    }
  }

  /**
   * Send email notification for transaction
   */
  private async sendEmailNotification(
    userEmail: string,
    transactionData: {
      type: 'DEPOSIT' | 'WITHDRAW';
      amount: number;
      asset: string;
      transactionId: string;
      fee?: number;
      balance: number;
      userName: string;
      transactionHash?: string;
    },
  ): Promise<void> {
    try {
      const htmlContent = this.renderTransactionTemplate(transactionData);
      const subject = transactionData.type === 'DEPOSIT' ? 'Deposit Successful' : 'Withdrawal Successful';

      const emailSent = await this.sesEmailService.sendEmail(
        userEmail,
        subject,
        htmlContent,
      );

      if (emailSent) {
        this.logger.log(`${transactionData.type} email notification sent to ${userEmail}`);
      } else {
        this.logger.warn(`Failed to send ${transactionData.type} email notification to ${userEmail}`);
      }
    } catch (error) {
      this.logger.error(`Failed to send ${transactionData.type} email notification to ${userEmail}`, error);
    }
  }

  /**
   * Render transaction success template with data
   */
  private renderTransactionTemplate(transactionData: {
    type: 'DEPOSIT' | 'WITHDRAW';
    amount: number;
    asset: string;
    transactionId: string;
    fee?: number;
    balance: number;
    userName: string;
    transactionHash?: string;
  }): string {
    try {
      // Load template from file if not in cache
      const templateName = 'transaction-success.html';
      let template = this.templateCache.get(templateName);
      
      if (!template) {
        // Try multiple possible paths for the template file
        const possiblePaths = [
          join(__dirname, 'templates', templateName), // Production path
          join(__dirname, '..', 'notifications', 'templates', templateName), // Development path
          join(process.cwd(), 'src', 'notifications', 'templates', templateName), // Source path
        ];
        
        let templateContent: string | null = null;
        
        for (const path of possiblePaths) {
          try {
            templateContent = readFileSync(path, 'utf8');
            break;
          } catch (error) {
            // Continue to next path
            continue;
          }
        }
        
        if (!templateContent) {
          throw new Error(`Could not find template file ${templateName} in any of the expected locations`);
        }
        
        template = templateContent;
        this.templateCache.set(templateName, template);
      }

      // Generate transaction explorer URL if transaction hash is provided
      let transactionExplorerUrl = '';
      if (transactionData.transactionHash) {
        // Get chain information based on the asset
        const chainInfo = this.getChainInfoForAsset(transactionData.asset);
        const isTestNet = process.env.IS_TESTNET === 'true';
        // Generate the explorer URL
        transactionExplorerUrl = this.getChainExplorerUrl(
          chainInfo.chainName,
          chainInfo.chainId,
          isTestNet,
          transactionData.transactionHash
        );
      }

      // Simple template replacement (in a real app, you might want to use a proper templating engine)
      const replacements = {
        '{{transactionType}}': transactionData.type,
        '{{transactionType.toLowerCase()}}': transactionData.type.toLowerCase(),
        '{{userName}}': transactionData.userName,
        '{{transactionId}}': transactionData.transactionId,
        '{{transactionDate}}': new Date().toLocaleString(),
        '{{asset}}': transactionData.asset,
        '{{amount}}': transactionData.amount.toString(),
        '{{amountClass}}': transactionData.type === 'DEPOSIT' ? 'amount-positive' : 'amount-negative',
        '{{fee}}': transactionData.fee?.toString() || '',
        '{{balance}}': transactionData.balance.toString(),
        '{{transactionHash}}': transactionData.transactionHash || '',
        '{{transactionExplorerUrl}}': transactionExplorerUrl,
        '{{platformName}}': process.env.PLATFORM_NAME || 'Exchange Platform',
        '{{supportEmail}}': process.env.SUPPORT_EMAIL || 'support@exchange.com',
        '{{dashboardUrl}}': process.env.DASHBOARD_URL || 'https://exchange.com/dashboard',
        '{{privacyUrl}}': process.env.PRIVACY_URL || 'https://exchange.com/privacy',
        '{{termsUrl}}': process.env.TERMS_URL || 'https://exchange.com/terms',
        '{{supportUrl}}': process.env.SUPPORT_URL || 'https://exchange.com/support',
        '{{companyAddress}}': process.env.COMPANY_ADDRESS || '123 Exchange Street, Crypto City, CC 12345',
        '{{currentYear}}': new Date().getFullYear().toString(),
        '{{#if fee}}': transactionData.fee ? '' : '<!--',
        '{{/if}}': transactionData.fee ? '' : '-->',
        '{{#if transactionHash}}': transactionData.transactionHash ? '' : '<!--',
        '{{/if transactionHash}}': transactionData.transactionHash ? '' : '-->',
      };

      let htmlContent = template;
      for (const [placeholder, replacement] of Object.entries(replacements)) {
        // Handle conditional blocks
        if (placeholder === '{{#if fee}}' || placeholder === '{{/if}}' || 
            placeholder === '{{#if transactionHash}}' || placeholder === '{{/if transactionHash}}') {
          htmlContent = htmlContent.replace(placeholder, replacement);
        } else {
          // Regular replacement - escape special regex characters
          const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          htmlContent = htmlContent.replace(new RegExp(escapedPlaceholder, 'g'), replacement);
        }
      }

      return htmlContent;
    } catch (error) {
      this.logger.error('Failed to render transaction template', error);
      // Fallback to simple text content
      return `
        <h2>Transaction ${transactionData.type}</h2>
        <p>Hello ${transactionData.userName},</p>
        <p>Your ${transactionData.type.toLowerCase()} of ${transactionData.amount} ${transactionData.asset} has been successfully processed.</p>
        <p>Transaction ID: ${transactionData.transactionId}</p>
        <p>Date: ${new Date().toLocaleString()}</p>
        ${transactionData.transactionHash ? `<p>Transaction Hash: ${transactionData.transactionHash}</p>` : ''}
      `;
    }
  }
}