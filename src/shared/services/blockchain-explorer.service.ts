import { Injectable } from '@nestjs/common';

@Injectable()
export class BlockchainExplorerService {
    /**
     * Generate blockchain explorer URL for a transaction hash
     * @param asset The asset symbol (e.g., BTC, ETH)
     * @param transactionHash The transaction hash
     * @returns The explorer URL
     */
    generateExplorerUrl(asset: string, transactionHash: string): string {
        if (!transactionHash || transactionHash === 'N/A') {
            return '';
        }

        // Check if we're running in testnet mode
        const isTestnet = process.env.IS_TESTNET === 'true';

        console.log(isTestnet)
        // Asset to blockchain mapping
        const assetToChain: { [key: string]: { name: string; isTestnet: boolean } } = {
            'BTC': { name: 'Bitcoin', isTestnet },
            'ETH': { name: 'Ethereum', isTestnet },
            'USDT': { name: 'Ethereum', isTestnet },
            'USDC': { name: 'Ethereum', isTestnet },
            'BNB': { name: 'Binance Smart Chain', isTestnet },
            'MATIC': { name: 'Polygon', isTestnet },
            'SOL': { name: 'Solana', isTestnet },
            'AVAX': { name: 'Avalanche', isTestnet },
            'DOT': { name: 'Polkadot', isTestnet },
            'ADA': { name: 'Cardano', isTestnet },
        };

        // Explorer URLs for different chains
        const explorerUrls: { [key: string]: { mainnet: string; testnet: string } } = {
            'Bitcoin': {
                mainnet: 'https://blockstream.info/tx/',
                testnet: 'https://blockstream.info/testnet/tx/'
            },
            'Ethereum': {
                mainnet: 'https://etherscan.io/tx/',
                testnet: 'https://sepolia.etherscan.io/tx/'
            },
            'Binance Smart Chain': {
                mainnet: 'https://bscscan.com/tx/',
                testnet: 'https://testnet.bscscan.com/tx/'
            },
            'Polygon': {
                mainnet: 'https://polygonscan.com/tx/',
                testnet: 'https://mumbai.polygonscan.com/tx/'
            },
            'Solana': {
                mainnet: 'https://solscan.io/tx/',
                testnet: 'https://solscan.io/tx/?cluster=devnet'
            },
            'Avalanche': {
                mainnet: 'https://snowtrace.io/tx/',
                testnet: 'https://testnet.snowtrace.io/tx/'
            },
            'Polkadot': {
                mainnet: 'https://polkadot.subscan.io/extrinsic/',
                testnet: 'https://westend.subscan.io/extrinsic/'
            },
            'Cardano': {
                mainnet: 'https://cardanoscan.io/transaction/',
                testnet: 'https://testnet.cardanoscan.io/transaction/'
            }
        };

        // Get chain information for the asset
        const chainInfo = assetToChain[asset] || { name: 'Ethereum', isTestnet };
        const chainName = chainInfo.name;

        // Get explorer URL
        const urls = explorerUrls[chainName];
        if (!urls) {
            return ''; // No explorer URL found
        }
        console.log("EXPLORES VALUES", isTestnet, urls)
        return (isTestnet ? urls.testnet : urls.mainnet) + transactionHash;
    }
}