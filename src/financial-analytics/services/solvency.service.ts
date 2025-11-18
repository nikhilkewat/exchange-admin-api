import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { fireblocks, fireblocksClass } from '../../webhooks/fireblock';
import { AssetSolvencyDto, SolvencyDto } from '../dto/solvency.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

// Define interface for CoinGecko API response
interface CoinGeckoPriceResponse {
    [coinId: string]: {
        usd: number;
    };
}

@Injectable()
export class SolvencyService {
    private readonly logger = new Logger(SolvencyService.name);

    constructor(
        private prisma: PrismaService,
        private httpService: HttpService,
    ) { }

    /**
     * Get exchange solvency information
     * Calculates total liabilities (user deposits) and total assets (Fireblocks balances)
     * Returns solvency ratio for each asset and overall
     */
    async getSolvency(): Promise<SolvencyDto> {
        try {
            // Get total liabilities (user deposits) by asset
            const liabilitiesByAsset = await this.getLiabilitiesByAsset();

            // Get total assets (exchange balances) from Fireblocks
            const assetsByAsset = await this.getAssetsFromFireblocks();

            // Combine data and calculate solvency ratios
            const solvencyData = await this.calculateSolvency(liabilitiesByAsset, assetsByAsset);

            return solvencyData;
        } catch (error) {
            this.logger.error('Error calculating solvency:', error);
            throw error;
        }
    }

    /**
     * Get cryptocurrency prices from CoinGecko API
     * @param coinIds Array of coin IDs or symbols
     * @returns Map of coin IDs to their USD prices
     */
    async getCoinPricesFromCoinGecko(coinIds: string[]): Promise<Map<string, number>> {
        try {
            if (!coinIds || coinIds.length === 0) {
                return new Map<string, number>();
            }

            // Format coin IDs for CoinGecko API
            // We need to map our internal coin symbols to CoinGecko IDs
            const coinGeckoIds = coinIds.map(id => this.mapToCoinGeckoId(id));

            // Remove any undefined IDs
            const validIds = coinGeckoIds.filter((id): id is string => id !== undefined);

            if (validIds.length === 0) {
                return new Map<string, number>();
            }

            const idsParam = validIds.join(',');
            const url = `https://api.coingecko.com/api/v3/simple/price?ids=${idsParam}&vs_currencies=usd`;

            this.logger.log(`Fetching prices from CoinGecko for: ${idsParam}`);

            const response = await firstValueFrom(this.httpService.get<CoinGeckoPriceResponse>(url));

            const prices = new Map<string, number>();

            // Map CoinGecko response back to our internal coin IDs
            for (const [coinGeckoId, data] of Object.entries(response.data)) {
                const internalId = this.mapFromCoinGeckoId(coinGeckoId);
                if (internalId && data && 'usd' in data && typeof data.usd === 'number') {
                    prices.set(internalId, data.usd);
                }
            }

            return prices;
        } catch (error) {
            this.logger.error('Error fetching prices from CoinGecko:', error);
            // Return empty map as fallback
            return new Map<string, number>();
        }
    }

    /**
     * Map internal coin symbols/IDs to CoinGecko IDs
     * @param internalId Internal coin identifier
     * @returns CoinGecko ID or undefined if not found
     */
    private mapToCoinGeckoId(internalId: string): string | undefined {
        // This is a basic mapping - in a real implementation, you might want to
        // store this mapping in a database or configuration file
        const mapping: { [key: string]: string } = {
            'BTC': 'bitcoin',
            'ETH': 'ethereum',
            'USDT': 'tether',
            'USDC': 'usd-coin',
            'BNB': 'binancecoin',
            'XRP': 'ripple',
            'ADA': 'cardano',
            'SOL': 'solana',
            'DOGE': 'dogecoin',
            'DOT': 'polkadot',
            'AVAX': 'avalanche-2',
            'TRX': 'tron',
            'MATIC': 'matic-network',
            'LTC': 'litecoin',
            'SHIB': 'shiba-inu',
            'UNI': 'uniswap',
            'LINK': 'chainlink',
            'ATOM': 'cosmos',
            'ETC': 'ethereum-classic',
            'BCH': 'bitcoin-cash',
            'XLM': 'stellar',
            'FIL': 'filecoin',
            'HBAR': 'hedera-hashgraph',
            'APE': 'apecoin',
            'QNT': 'quant-network',
            'IMX': 'immutable-x',
            'THETA': 'theta-token',
            'VET': 'vechain',
            'FTM': 'fantom',
            'EOS': 'eos',
            'AXS': 'axie-infinity',
            'SAND': 'the-sandbox',
            'MANA': 'decentraland',
            'AAVE': 'aave',
            'NEAR': 'near',
            'ALGO': 'algorand',
            'XTZ': 'tezos',
            'FLOW': 'flow',
            'GALA': 'gala',
            'MINA': 'mina-protocol',
            'HNT': 'helium',
            'KAVA': 'kava',
            'AR': 'arweave',
            'WAVES': 'waves',
            'ZIL': 'zilliqa',
            'CHZ': 'chiliz',
            'ENJ': 'enjincoin',
            'BAT': 'basic-attention-token',
            'LRC': 'loopring',
            'KSM': 'kusama',
            'DASH': 'dash',
            'ZEC': 'zcash',
            'CRV': 'curve-dao-token',
            'COMP': 'compound-governance-token',
            'MKR': 'maker',
            'SNX': 'synthetix-network-token',
            'YFI': 'yearn-finance',
            'SUSHI': 'sushi',
            'REN': 'republic-protocol',
            'UMA': 'uma',
            'BNT': 'bancor',
            'GRT': 'the-graph',
            '1INCH': '1inch',
            'DYDX': 'dydx',
            'LUNA': 'terra-luna',
            'UST': 'terrausd',
        };

        // Try direct mapping first
        if (mapping[internalId]) {
            return mapping[internalId];
        }

        // Try case-insensitive mapping
        const upperId = internalId.toUpperCase();
        if (mapping[upperId]) {
            return mapping[upperId];
        }

        // If not found, return undefined
        return undefined;
    }

    /**
     * Map CoinGecko IDs back to internal coin identifiers
     * @param coinGeckoId CoinGecko identifier
     * @returns Internal coin identifier
     */
    private mapFromCoinGeckoId(coinGeckoId: string): string | undefined {
        const reverseMapping: { [key: string]: string } = {
            'bitcoin': 'BTC',
            'ethereum': 'ETH',
            'tether': 'USDT',
            'usd-coin': 'USDC',
            'binancecoin': 'BNB',
            'ripple': 'XRP',
            'cardano': 'ADA',
            'solana': 'SOL',
            'dogecoin': 'DOGE',
            'polkadot': 'DOT',
            'avalanche-2': 'AVAX',
            'tron': 'TRX',
            'matic-network': 'MATIC',
            'litecoin': 'LTC',
            'shiba-inu': 'SHIB',
            'uniswap': 'UNI',
            'chainlink': 'LINK',
            'cosmos': 'ATOM',
            'ethereum-classic': 'ETC',
            'bitcoin-cash': 'BCH',
            'stellar': 'XLM',
            'filecoin': 'FIL',
            'hedera-hashgraph': 'HBAR',
            'apecoin': 'APE',
            'quant-network': 'QNT',
            'immutable-x': 'IMX',
            'theta-token': 'THETA',
            'vechain': 'VET',
            'fantom': 'FTM',
            'eos': 'EOS',
            'axie-infinity': 'AXS',
            'the-sandbox': 'SAND',
            'decentraland': 'MANA',
            'aave': 'AAVE',
            'near': 'NEAR',
            'algorand': 'ALGO',
            'tezos': 'XTZ',
            'flow': 'FLOW',
            'gala': 'GALA',
            'mina-protocol': 'MINA',
            'helium': 'HNT',
            'kava': 'KAVA',
            'arweave': 'AR',
            'waves': 'WAVES',
            'zilliqa': 'ZIL',
            'chiliz': 'CHZ',
            'enjincoin': 'ENJ',
            'basic-attention-token': 'BAT',
            'loopring': 'LRC',
            'kusama': 'KSM',
            'dash': 'DASH',
            'zcash': 'ZEC',
            'curve-dao-token': 'CRV',
            'compound-governance-token': 'COMP',
            'maker': 'MKR',
            'synthetix-network-token': 'SNX',
            'yearn-finance': 'YFI',
            'sushi': 'SUSHI',
            'republic-protocol': 'REN',
            'uma': 'UMA',
            'bancor': 'BNT',
            'the-graph': 'GRT',
            '1inch': '1INCH',
            'dydx': 'DYDX',
            'terra-luna': 'LUNA',
            'terrausd': 'UST',
        };

        return reverseMapping[coinGeckoId] || coinGeckoId;
    }

    /**
     * Get total user deposits (liabilities) grouped by asset
     */
    private async getLiabilitiesByAsset(): Promise<Map<string, number>> {
        try {
            // Get all completed deposits grouped by coin
            const depositAggregates = await this.prisma.deposits.groupBy({
                by: ['coinId'],
                where: {
                    state: 'COMPLETED',
                    deletedAt: null,
                },
                _sum: {
                    amount: true,
                },
            });

            // Get all completed withdrawals grouped by coin
            const withdrawalAggregates = await this.prisma.withdraws.groupBy({
                by: ['coinId'],
                where: {
                    state: 'COMPLETED',
                    deletedAt: null,
                },
                _sum: {
                    amount: true,
                },
            });

            // Create maps for easier access
            const depositMap = new Map<string, number>();
            depositAggregates.forEach(deposit => {
                depositMap.set(deposit.coinId, deposit._sum.amount || 0);
            });

            const withdrawalMap = new Map<string, number>();
            withdrawalAggregates.forEach(withdrawal => {
                withdrawalMap.set(withdrawal.coinId, withdrawal._sum.amount || 0);
            });

            // Calculate net liabilities (deposits - withdrawals) by asset
            const liabilitiesByAsset = new Map<string, number>();

            // Process all unique coin IDs
            const allCoinIds = new Set([
                ...depositAggregates.map(d => d.coinId),
                ...withdrawalAggregates.map(w => w.coinId),
            ]);

            for (const coinId of allCoinIds) {
                const totalDeposits = depositMap.get(coinId) || 0;
                const totalWithdrawals = withdrawalMap.get(coinId) || 0;
                const netLiabilities = totalDeposits - totalWithdrawals;

                // Only include assets with positive liabilities
                if (netLiabilities > 0) {
                    liabilitiesByAsset.set(coinId, netLiabilities);
                }
            }

            console.log("liabilitiesByAsset", liabilitiesByAsset)
            return liabilitiesByAsset;
        } catch (error) {
            this.logger.error('Error getting liabilities by asset:', error);
            throw error;
        }
    }

    /**
     * Get total exchange balances (assets) from Fireblocks
     */
    private async getAssetsFromFireblocks(): Promise<Map<string, number>> {
        try {
            // Get all vault accounts from Fireblocks
            const vaultAccounts = await fireblocks.getVaultAccountsWithPageInfo({});
            const coins = await this.prisma.coins.findMany({
                where: {
                    deletedAt: null,
                },
                select: {
                    id: true,
                    nameId: true,
                    symbol: true,
                    priceUsd: true,
                    fireBlocksLegacyId: true,
                    fireBlockSymbol: true
                },
            });
            console.log("all coins", coins)
            // Aggregate balances by asset
            const assetsByAsset = new Map<string, number>();

            vaultAccounts.accounts.forEach(account => {
                if (account.assets) {
                    account.assets.forEach(asset => {
                        const currentBalance = assetsByAsset.get(asset.id) || 0;
                        const assetBalance = parseFloat(asset.total) || 0;
                        const coin = coins.find(x => x.fireBlocksLegacyId === asset.id);
                    
                        if (assetsByAsset.has(coin?.id || asset.id)) {
                            const t = assetsByAsset.get(coin?.id || asset.id) || 0;
                          
                            assetsByAsset.set(coin?.id || asset.id, t+ currentBalance + assetBalance);
                        }
                        else {
                            assetsByAsset.set(coin?.id || asset.id, currentBalance + assetBalance);
                        }
                    });
                }
            });
            console.log("assetsByAsset", assetsByAsset)
            return assetsByAsset;
        } catch (error) {
            this.logger.error('Error getting assets from Fireblocks:', error);
            throw error;
        }
    }

    /**
     * Calculate solvency ratios by combining liabilities and assets data
     */
    private async calculateSolvency(
        liabilitiesByAsset: Map<string, number>,
        assetsByAsset: Map<string, number>,
    ): Promise<SolvencyDto> {
        // Get coin information for all assets
        const allCoinIds = Array.from(new Set([
            ...liabilitiesByAsset.keys(),
            ...assetsByAsset.keys(),
        ]));

        console.log("All Coin IDs", allCoinIds)
        // Get coin details for all relevant coins
        const coins = await this.prisma.coins.findMany({
            where: {
                id: { in: allCoinIds },
                deletedAt: null,
            },
            select: {
                id: true,
                nameId: true,
                symbol: true,
                priceUsd: true,
            },
        });

        // Create a map for quick lookup
        const coinMap = new Map(coins.map(coin => [coin.id, coin]));
        console.log("Coin Map", coinMap)
        // Get current prices from CoinGecko for more accurate USD conversion
        const coinSymbols = coins.map(coin => coin.symbol).filter((symbol): symbol is string => symbol !== null);
        const coinPrices = await this.getCoinPricesFromCoinGecko(coinSymbols);

        console.log(coinPrices)

        const byAsset: AssetSolvencyDto[] = [];
        let totalLiabilitiesUsd = 0;
        let totalAssetsUsd = 0;

        for (const coinId of allCoinIds) {
            const coin = coinMap.get(coinId);
            const symbol = coin?.symbol || coinId;
            const priceSymbol = coin?.symbol || coinId.split("_")[0];

            console.log("SYMBOL", symbol);
            // Use CoinGecko price if available, otherwise fall back to database price
            let priceUsd: number;

            if (priceSymbol && coinPrices.has(priceSymbol)) {
                console.log("COINGECKO PRICE", priceSymbol, coinPrices.get(priceSymbol)!);
                priceUsd = coinPrices.get(priceSymbol)!;
            } else if (coin?.priceUsd) {
                priceUsd = parseFloat(coin.priceUsd);
            } else {
                priceUsd = 1; // Default to 1 if no price
            }



            const liabilities = liabilitiesByAsset.get(coinId) || 0;
            const assets = assetsByAsset.get(coinId) || 0;


            const liabilitiesUsd = liabilities * priceUsd;
            const assetsUsd = assets * priceUsd;


            const difference = assets - liabilities;
            const differenceUsd = assetsUsd - liabilitiesUsd;
            const solvencyRatio = liabilities > 0 ? assets / liabilities : 0;

            // Add to totals
            totalLiabilitiesUsd += liabilitiesUsd;
            totalAssetsUsd += assetsUsd;

            console.log(priceUsd, { symbol, liabilities: liabilities.toFixed(8), totalAssets: assets.toFixed(8), totalLiabilitiesUsd: liabilitiesUsd.toFixed(2), totalAssetsUsd: assetsUsd.toFixed(2) })
            byAsset.push({
                asset: symbol,
                totalLiabilities: liabilities.toFixed(8),
                totalAssets: assets.toFixed(8),
                totalLiabilitiesUsd: liabilitiesUsd.toFixed(2),
                totalAssetsUsd: assetsUsd.toFixed(2),
                solvencyRatio: solvencyRatio.toFixed(2),
                difference: difference.toFixed(8),
            });
        }


        const overallSolvencyRatio =
            totalLiabilitiesUsd > 0 ? totalAssetsUsd / totalLiabilitiesUsd : 0;
        const differenceUsd = totalAssetsUsd - totalLiabilitiesUsd;

        return {
            totalLiabilitiesUsd: totalLiabilitiesUsd.toFixed(2),
            totalAssetsUsd: totalAssetsUsd.toFixed(2),
            solvencyRatio: overallSolvencyRatio.toFixed(2),
            differenceUsd: differenceUsd.toFixed(2),
            byAsset,
        };
    }
}