import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  WalletAnalyticsQueryDto,
  HighValueUsersQueryDto,
  WalletCreationAnalyticsDto,
  BalanceAnalyticsDto,
  ZeroBalanceUsersDto,
  HighValueUserDto,
  CurrencyPreferencesDto,
  PaginatedHighValueUsersDto,
  WalletFundsSummaryDto,
  LedgerBalanceDto,
  PaginatedLedgerBalancesDto,
} from '../dto/wallet-analytics.dto';

@Injectable()
export class WalletAnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get wallet creation analytics
   */
  async getWalletCreationAnalytics(
    queryDto: WalletAnalyticsQueryDto,
  ): Promise<WalletCreationAnalyticsDto> {
    const { startDate, endDate, coinSymbol } = queryDto;

    // Build date filters
    const dateFilter: any = {};
if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Set to beginning of the day
      dateFilter.gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set to end of the day
      dateFilter.lte = end;
    }

    // Build coin filter
    const coinFilter = coinSymbol
      ? {
          Coins: {
            symbol: {
              equals: coinSymbol,
              mode: 'insensitive' as const,
            },
          },
        }
      : {};

    const whereClause = {
      deletedAt: null,
      ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
      ...coinFilter,
    };

    // Get total wallet counts
    const [
      totalWallets,
      totalUsersWithWallets,
      walletsLast24h,
      walletsLast7Days,
      walletsLast30Days,
      byCryptocurrency,
    ] = await Promise.all([
      // Total wallets
      this.prisma.userWallet.count({ where: whereClause }),

      // Total users with wallets
      this.prisma.userWallet
        .findMany({
          where: whereClause,
          select: { userId: true },
          distinct: ['userId'],
        })
        .then((result) => result.length),

      // Wallets in last 24 hours
      this.prisma.userWallet.count({
        where: {
          ...whereClause,
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Wallets in last 7 days
      this.prisma.userWallet.count({
        where: {
          ...whereClause,
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Wallets in last 30 days
      this.prisma.userWallet.count({
        where: {
          ...whereClause,
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Breakdown by cryptocurrency
      (async () => {
        // Use a completely different approach to avoid join issues
        let results: Array<{ coinSymbol: string; walletCount: number }> = [];

        if (coinSymbol) {
          // When filtering by specific coin, get count directly
          const targetCoin = await this.prisma.coins.findFirst({
            where: {
              symbol: {
                equals: coinSymbol,
                mode: 'insensitive' as const,
              },
              deletedAt: null,
            },
            select: { id: true, symbol: true },
          });

          if (targetCoin) {
            const baseWhereClause = {
              deletedAt: null,
              coinId: targetCoin.id,
              ...(Object.keys(dateFilter).length > 0 && {
                createdAt: dateFilter,
              }),
            };

            const count = await this.prisma.userWallet.count({
              where: baseWhereClause,
            });

            results = [
              {
                coinSymbol: targetCoin.symbol || 'UNKNOWN',
                walletCount: count,
              },
            ];
          }
        } else {
          // No coin filter - get all unique coinIds first, then count each
          const uniqueCoins = await this.prisma.userWallet.findMany({
            where: {
              deletedAt: null,
              ...(Object.keys(dateFilter).length > 0 && {
                createdAt: dateFilter,
              }),
            },
            select: { coinId: true },
            distinct: ['coinId'],
          });

          // Get coin details
          const coinIds = uniqueCoins.map((w) => w.coinId);
          const coins = await this.prisma.coins.findMany({
            where: { id: { in: coinIds }, deletedAt: null },
            select: { id: true, symbol: true },
          });

          // Count wallets for each coin
          const counts = await Promise.all(
            coinIds.map(async (coinId) => {
              const count = await this.prisma.userWallet.count({
                where: {
                  deletedAt: null,
                  coinId,
                  ...(Object.keys(dateFilter).length > 0 && {
                    createdAt: dateFilter,
                  }),
                },
              });

              const coin = coins.find((c) => c.id === coinId);
              return {
                coinSymbol: coin?.symbol || 'UNKNOWN',
                walletCount: count,
              };
            }),
          );

          // Sort by count in descending order
          results = counts.sort((a, b) => b.walletCount - a.walletCount);
        }

        return results;
      })(),
    ]);

    const averageWalletsPerUser =
      totalUsersWithWallets > 0
        ? parseFloat((totalWallets / totalUsersWithWallets).toFixed(2))
        : 0;

    return {
      totalWallets,
      totalUsersWithWallets,
      averageWalletsPerUser,
      walletsLast24h,
      walletsLast7Days,
      walletsLast30Days,
      byCryptocurrency,
    };
  }

  /**
   * Get total user balances by cryptocurrency
   */
  async getTotalUserBalances(
    queryDto: WalletAnalyticsQueryDto,
  ): Promise<BalanceAnalyticsDto[]> {
    const { coinSymbol } = queryDto;

    const coinFilter = coinSymbol
      ? {
          symbol: {
            equals: coinSymbol,
            mode: 'insensitive' as const,
          },
        }
      : {};

    // Get balance data by avoiding groupBy to prevent ambiguous column references
    let balanceData: Array<{ walletId: string; _sum: { signedValue: any } }> =
      [];

    if (coinSymbol) {
      // When filtering by specific coin
      const targetCoin = await this.prisma.coins.findFirst({
        where: {
          symbol: {
            equals: coinSymbol,
            mode: 'insensitive' as const,
          },
          deletedAt: null,
        },
        select: { id: true },
      });

      if (targetCoin) {
        const transactions = await this.prisma.userWalletTransaction.findMany({
          where: {
            deletedAt: null,
            UserWallet: {
              deletedAt: null,
              coinId: targetCoin.id,
            },
          },
          select: {
            walletId: true,
            signedValue: true,
          },
        });

        // Group by walletId manually
        const grouped = new Map<string, number>();
        transactions.forEach((tx) => {
          const current = grouped.get(tx.walletId) || 0;
          grouped.set(
            tx.walletId,
            current + parseFloat(tx.signedValue?.toString() || '0'),
          );
        });

        balanceData = Array.from(grouped.entries()).map(([walletId, sum]) => ({
          walletId,
          _sum: { signedValue: sum },
        }));
      }
    } else {
      // No coin filter - get all transactions
      const transactions = await this.prisma.userWalletTransaction.findMany({
        where: {
          deletedAt: null,
          UserWallet: {
            deletedAt: null,
          },
        },
        select: {
          walletId: true,
          signedValue: true,
        },
      });

      // Group by walletId manually
      const grouped = new Map<string, number>();
      transactions.forEach((tx) => {
        const current = grouped.get(tx.walletId) || 0;
        grouped.set(
          tx.walletId,
          current + parseFloat(tx.signedValue?.toString() || '0'),
        );
      });

      balanceData = Array.from(grouped.entries()).map(([walletId, sum]) => ({
        walletId,
        _sum: { signedValue: sum },
      }));
    }

    // Get wallet details for the balance data
    const walletIds = balanceData.map((b) => b.walletId);
    const wallets = await this.prisma.userWallet.findMany({
      where: {
        id: { in: walletIds },
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            id: true,
            symbol: true,
            name: true,
            priceUsd: true,
          },
        },
      },
    });

    // Group balances by coin
    const balancesByCoin = new Map<
      string,
      {
        coinId: string;
        symbol: string;
        name: string;
        priceUsd: string;
        balances: number[];
        holdersCount: number;
      }
    >();

    balanceData.forEach((balance) => {
      const wallet = wallets.find((w) => w.id === balance.walletId);
      if (!wallet || !balance._sum.signedValue) return;

      const balanceValue = parseFloat(balance._sum.signedValue.toString());
      if (balanceValue <= 0) return; // Skip zero/negative balances

      const coinKey = wallet.Coins.symbol || 'UNKNOWN';
      if (!balancesByCoin.has(coinKey)) {
        balancesByCoin.set(coinKey, {
          coinId: wallet.Coins.id,
          symbol: wallet.Coins.symbol || 'UNKNOWN',
          name: wallet.Coins.name || 'Unknown Coin',
          priceUsd: wallet.Coins.priceUsd || '0',
          balances: [],
          holdersCount: 0,
        });
      }

      const coinData = balancesByCoin.get(coinKey)!;
      coinData.balances.push(balanceValue);
      coinData.holdersCount++;
    });

    // Calculate analytics for each coin
    return Array.from(balancesByCoin.values())
      .map((coinData) => {
        const totalBalance = coinData.balances.reduce(
          (sum, bal) => sum + bal,
          0,
        );
        const averageBalance = totalBalance / coinData.balances.length;
        const maxBalance = Math.max(...coinData.balances);
        const minBalance = Math.min(...coinData.balances);
        const priceUsd = parseFloat(coinData.priceUsd) || 0;

        return {
          coinSymbol: coinData.symbol,
          coinName: coinData.name,
          totalBalance: totalBalance.toFixed(8),
          totalBalanceUsd: (totalBalance * priceUsd).toLocaleString('en-US', {
            minimumFractionDigits: 2,
          }),
          holdersCount: coinData.holdersCount,
          averageBalance: averageBalance.toFixed(8),
          averageBalanceUsd: (averageBalance * priceUsd).toLocaleString(
            'en-US',
            { minimumFractionDigits: 2 },
          ),
          maxBalance: maxBalance.toFixed(8),
          minBalance: minBalance.toFixed(8),
        };
      })
      .sort(
        (a, b) =>
          parseFloat(b.totalBalanceUsd.replace(/,/g, '')) -
          parseFloat(a.totalBalanceUsd.replace(/,/g, '')),
      );
  }

  /**
   * Get zero balance users analytics
   */
  async getZeroBalanceUsers(
    queryDto: WalletAnalyticsQueryDto,
  ): Promise<ZeroBalanceUsersDto> {
    // Get all users with wallets
    const usersWithWallets = await this.prisma.userWallet.findMany({
      where: { deletedAt: null },
      select: { userId: true, coinId: true },
      distinct: ['userId'],
    });

    const totalUsers = usersWithWallets.length;

    // Get users with positive balances by avoiding groupBy to prevent ambiguous column references
    const transactions = await this.prisma.userWalletTransaction.findMany({
      where: {
        deletedAt: null,
        UserWallet: { deletedAt: null },
      },
      select: {
        walletId: true,
        signedValue: true,
      },
    });

    // Group by walletId and sum manually
    const walletSums = new Map<string, number>();
    transactions.forEach((tx) => {
      const current = walletSums.get(tx.walletId) || 0;
      walletSums.set(
        tx.walletId,
        current + parseFloat(tx.signedValue?.toString() || '0'),
      );
    });

    // Filter to only positive balances
    const positiveBalanceWalletIds = Array.from(walletSums.entries())
      .filter(([_, sum]) => sum > 0)
      .map(([walletId, _]) => walletId);

    const activeUserWallets = await this.prisma.userWallet.findMany({
      where: {
        id: { in: positiveBalanceWalletIds },
        deletedAt: null,
      },
      select: { userId: true },
      distinct: ['userId'],
    });

    const totalActiveUsers = activeUserWallets.length;
    const totalZeroBalanceUsers = totalUsers - totalActiveUsers;
    const zeroBalancePercentage =
      totalUsers > 0 ? (totalZeroBalanceUsers / totalUsers) * 100 : 0;

    // Get zero balance breakdown by cryptocurrency
    const byCryptocurrency: Array<{
      coinSymbol: string;
      zeroBalanceCount: number;
    }> = await this.prisma.coins
      .findMany({
        where: {
          deletedAt: null,
          UserWallet: { some: { deletedAt: null } },
        },
        select: {
          symbol: true,
          UserWallet: {
            select: { userId: true },
            distinct: ['userId'],
          },
        },
      })
      .then(async (coins) => {
        const breakdown: Array<{
          coinSymbol: string;
          zeroBalanceCount: number;
        }> = [];

        for (const coin of coins) {
          const totalUsersForCoin = coin.UserWallet.length;

          // Get users with positive balance for this coin by avoiding groupBy
          const coinTransactions =
            await this.prisma.userWalletTransaction.findMany({
              where: {
                deletedAt: null,
                UserWallet: {
                  deletedAt: null,
                  Coins: { symbol: coin.symbol },
                },
              },
              select: {
                walletId: true,
                signedValue: true,
              },
            });

          // Group by walletId and sum manually
          const coinWalletSums = new Map<string, number>();
          coinTransactions.forEach((tx) => {
            const current = coinWalletSums.get(tx.walletId) || 0;
            coinWalletSums.set(
              tx.walletId,
              current + parseFloat(tx.signedValue?.toString() || '0'),
            );
          });

          // Count users with positive balance
          const usersWithPositiveBalance = Array.from(
            coinWalletSums.values(),
          ).filter((sum) => sum > 0).length;
          const zeroBalanceCount = totalUsersForCoin - usersWithPositiveBalance;

          breakdown.push({
            coinSymbol: coin.symbol || 'UNKNOWN',
            zeroBalanceCount,
          });
        }

        return breakdown.sort(
          (a, b) => b.zeroBalanceCount - a.zeroBalanceCount,
        );
      });

    return {
      totalZeroBalanceUsers,
      totalActiveUsers,
      zeroBalancePercentage: parseFloat(zeroBalancePercentage.toFixed(2)),
      byCryptocurrency,
    };
  }

  /**
   * Get high-value users (whales)
   */
  async getHighValueUsers(
    queryDto: HighValueUsersQueryDto,
  ): Promise<PaginatedHighValueUsersDto> {
    const {
      minBalance = 10000,
      currency = 'USD',
      page = 1,
      limit = 50,
    } = queryDto;

    // Handle limit=0 case for returning all records
    const isUnlimited = limit === 0;
    const skip = isUnlimited ? 0 : (page - 1) * limit;
    const limitClause = isUnlimited ? '' : `LIMIT ${limit}`;
    const offsetClause = isUnlimited ? '' : `OFFSET ${skip}`;

    // This is a complex query - we'll need to calculate portfolio values
    // First, get users with their total portfolio values
    const userPortfolios = await this.prisma.$queryRaw`
      SELECT 
        u.id as "userId",
        u.email,
        u."firstName",
        u."lastName", 
        u."isVerified",
        u."createdAt",
        COALESCE(SUM(
          CASE 
            WHEN uwt."signedValue" IS NOT NULL AND c."priceUsd" IS NOT NULL 
            THEN uwt."signedValue" * CAST(c."priceUsd" as DECIMAL)
            ELSE 0 
          END
        ), 0) as "totalBalanceUsd"
      FROM "Users" u
      LEFT JOIN "UserWallet" uw ON u.id = uw."userId" AND uw."deletedAt" IS NULL
      LEFT JOIN "UserWalletTransaction" uwt ON uw.id = uwt."walletId" AND uwt."deletedAt" IS NULL
      LEFT JOIN "Coins" c ON uw."coinId" = c.id AND c."deletedAt" IS NULL
      WHERE u."deletedAt" IS NULL
      GROUP BY u.id, u.email, u."firstName", u."lastName", u."isVerified", u."createdAt"
      HAVING COALESCE(SUM(
        CASE 
          WHEN uwt."signedValue" IS NOT NULL AND c."priceUsd" IS NOT NULL 
          THEN uwt."signedValue" * CAST(c."priceUsd" as DECIMAL)
          ELSE 0 
        END
      ), 0) >= ${minBalance}
      ORDER BY "totalBalanceUsd" DESC
      ${isUnlimited ? '' : `${limitClause} ${offsetClause}`}
    `;

    // Get total count for pagination
    const totalResult = await this.prisma.$queryRaw`
      SELECT COUNT(*) as count
      FROM (
        SELECT u.id
        FROM "Users" u
        LEFT JOIN "UserWallet" uw ON u.id = uw."userId" AND uw."deletedAt" IS NULL
        LEFT JOIN "UserWalletTransaction" uwt ON uw.id = uwt."walletId" AND uwt."deletedAt" IS NULL
        LEFT JOIN "Coins" c ON uw."coinId" = c.id AND c."deletedAt" IS NULL
        WHERE u."deletedAt" IS NULL
        GROUP BY u.id
        HAVING COALESCE(SUM(
          CASE 
            WHEN uwt."signedValue" IS NOT NULL AND c."priceUsd" IS NOT NULL 
            THEN uwt."signedValue" * CAST(c."priceUsd" as DECIMAL)
            ELSE 0 
          END
        ), 0) >= ${minBalance}
      ) as filtered_users
    `;

    const total = parseInt((totalResult as any)[0].count);
    const actualLimit = isUnlimited ? total : limit;
    const totalPages = isUnlimited ? 1 : Math.ceil(total / limit);
    const currentPage = isUnlimited ? 1 : page;

    // Get detailed holdings for each high-value user
    const data: HighValueUserDto[] = await Promise.all(
      (userPortfolios as any).map(async (user) => {
        const holdings = await this.getUserHoldings(user.userId);

        return {
          userId: user.userId,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          totalBalanceUsd: parseFloat(user.totalBalanceUsd).toLocaleString(
            'en-US',
            { minimumFractionDigits: 2 },
          ),
          kycStatus: user.isVerified || 'NOTREADY',
          createdAt: user.createdAt,
          holdings,
        };
      }),
    );

    return {
      data,
      total,
      page: currentPage,
      limit: actualLimit,
      totalPages,
      hasNext: isUnlimited ? false : currentPage < totalPages,
      hasPrev: isUnlimited ? false : currentPage > 1,
    };
  }

  /**
   * Get currency preferences analytics
   */
  async getCurrencyPreferences(): Promise<CurrencyPreferencesDto[]> {
    const currencyStats = await this.prisma.coins.findMany({
      where: {
        deletedAt: null,
        UserWallet: { some: { deletedAt: null } },
      },
      include: {
        UserWallet: {
          where: { deletedAt: null },
          select: { userId: true },
        },
      },
    });

    const totalUsers = await this.prisma.users.count({
      where: { deletedAt: null },
    });

    // Calculate total portfolio value for percentage calculations
    const totalPortfolioValue = await this.prisma.$queryRaw`
      SELECT COALESCE(SUM(
        CASE 
          WHEN uwt."signedValue" IS NOT NULL AND c."priceUsd" IS NOT NULL 
          THEN uwt."signedValue" * CAST(c."priceUsd" as DECIMAL)
          ELSE 0 
        END
      ), 0) as total
      FROM "UserWalletTransaction" uwt
      LEFT JOIN "UserWallet" uw ON uwt."walletId" = uw.id AND uw."deletedAt" IS NULL
      LEFT JOIN "Coins" c ON uw."coinId" = c.id AND c."deletedAt" IS NULL
      WHERE uwt."deletedAt" IS NULL
    `;

    const totalValue = parseFloat((totalPortfolioValue as any)[0].total) || 1; // Avoid division by zero

    const preferences = await Promise.all(
      currencyStats.map(async (coin) => {
        const uniqueUsers = [...new Set(coin.UserWallet.map((w) => w.userId))];
        const userCount = uniqueUsers.length;
        const userPercentage = (userCount / totalUsers) * 100;

        // Get total volume and value for this coin
        const volumeData = await this.prisma.$queryRaw`
          SELECT 
            COALESCE(SUM(uwt."signedValue"), 0) as "totalVolume",
            COALESCE(SUM(uwt."signedValue" * CAST(c."priceUsd" as DECIMAL)), 0) as "totalValueUsd"
          FROM "UserWalletTransaction" uwt
          LEFT JOIN "UserWallet" uw ON uwt."walletId" = uw.id AND uw."deletedAt" IS NULL
          LEFT JOIN "Coins" c ON uw."coinId" = c.id AND c."deletedAt" IS NULL
          WHERE uwt."deletedAt" IS NULL AND c.id = ${coin.id}
        `;

        const volume = parseFloat((volumeData as any)[0].totalVolume) || 0;
        const valueUsd = parseFloat((volumeData as any)[0].totalValueUsd) || 0;
        const portfolioPercentage = (valueUsd / totalValue) * 100;

        // Determine popularity rank
        let popularityRank = 'LOW';
        if (userPercentage >= 50) popularityRank = 'HIGH';
        else if (userPercentage >= 20) popularityRank = 'MEDIUM';

        return {
          coinSymbol: coin.symbol || 'UNKNOWN',
          coinName: coin.name || 'Unknown Coin',
          userCount,
          userPercentage: parseFloat(userPercentage.toFixed(2)),
          totalVolume: volume.toFixed(8),
          totalValueUsd: valueUsd.toLocaleString('en-US', {
            minimumFractionDigits: 2,
          }),
          portfolioPercentage: parseFloat(portfolioPercentage.toFixed(2)),
          popularityRank,
        };
      }),
    );

    return preferences
      .filter((p) => p.userCount > 0)
      .sort((a, b) => b.userCount - a.userCount);
  }

  /**
   * Get ledger balances with user information
   */
  async getLedgerBalances(
    queryDto: WalletAnalyticsQueryDto,
  ): Promise<PaginatedLedgerBalancesDto> {
    const { page = 1, limit = 20, startDate, endDate, coinSymbol } = queryDto;

    // Build date filters
    const dateFilter: any = {};
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Set to beginning of the day
      dateFilter.gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set to end of the day
      dateFilter.lte = end;
    }

    // Build coin filter
    const coinFilter = coinSymbol
      ? {
          coin_id: {
            in: (
              await this.prisma.coins.findMany({
                where: {
                  symbol: {
                    equals: coinSymbol,
                    mode: 'insensitive',
                  },
                  deletedAt: null,
                },
                select: { id: true },
              })
            ).map((coin) => coin.id),
          },
        }
      : {};

    const whereClause = {
      created_at: Object.keys(dateFilter).length > 0 ? dateFilter : undefined,
      ...coinFilter,
    };

    // Calculate pagination
    const skip = (page - 1) * limit;
    const take = limit === 0 ? undefined : limit; // If limit is 0, get all records

    // Fetch ledger balances with user and coin information
    const [ledgerBalances, total] = await Promise.all([
      this.prisma.ledger_balance.findMany({
        where: whereClause,
        skip,
        take,
        orderBy: {
          created_at: 'desc',
        },
      }),
      this.prisma.ledger_balance.count({
        where: whereClause,
      }),
    ]);

    // Get user and coin information for all ledger balances
    const userIds = [...new Set(ledgerBalances.map((entry) => entry.user_id).filter((id): id is string => Boolean(id)))];
    const coinIds = [...new Set(ledgerBalances.map((entry) => entry.coin_id).filter((id): id is string => Boolean(id)))];

    const [users, coins] = await Promise.all([
      userIds.length > 0
        ? this.prisma.users.findMany({
            where: {
              id: { in: userIds },
            },
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          })
        : Promise.resolve([]),
      coinIds.length > 0
        ? this.prisma.coins.findMany({
            where: {
              id: { in: coinIds },
              deletedAt: null,
            },
            select: {
              id: true,
              symbol: true,
              nameId: true,
            },
          })
        : Promise.resolve([]),
    ]);

    // Create maps for quick lookup using Object.fromEntries
    const userMap = Object.fromEntries(users.map(user => [user.id, user]));
    const coinMap = Object.fromEntries(coins.map(coin => [coin.id, coin]));

    // Transform to DTO format
    const data: LedgerBalanceDto[] = ledgerBalances.map((entry) => {
      const user = entry.user_id ? userMap[entry.user_id] : undefined;
      const coin = entry.coin_id ? coinMap[entry.coin_id] : undefined;

      return {
        id: entry.id,
        operation: entry.operation || '',
        amount: entry.amount || 0,
        fee: entry.fee || 0,
        gasFee: entry.gas_fee || 0,
        commission: entry.commission || 0,
        userBalance: entry.user_balance || 0,
        userId: entry.user_id || '',
        userEmail: user?.email || '',
        userFirstName: user?.firstName || undefined,
        userLastName: user?.lastName || undefined,
        coinSymbol: coin?.symbol || '',
        coinName: coin?.nameId || '',
        createdAt: entry.created_at || new Date(),
      };
    });

    const totalPages = limit === 0 ? 1 : Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit: limit === 0 ? total : limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Helper method to get user holdings
   */
  private async getUserHoldings(
    userId: string,
  ): Promise<
    Array<{ coinSymbol: string; balance: string; balanceUsd: string }>
  > {
    const holdings = (await this.prisma.$queryRaw`
      SELECT 
        c.symbol as "coinSymbol",
        COALESCE(SUM(uwt."signedValue"), 0) as balance,
        COALESCE(SUM(uwt."signedValue" * CAST(c."priceUsd" as DECIMAL)), 0) as "balanceUsd"
      FROM "UserWallet" uw
      LEFT JOIN "UserWalletTransaction" uwt ON uw.id = uwt."walletId" AND uwt."deletedAt" IS NULL
      LEFT JOIN "Coins" c ON uw."coinId" = c.id AND c."deletedAt" IS NULL
      WHERE uw."userId" = ${userId} AND uw."deletedAt" IS NULL
      GROUP BY c.symbol, c."priceUsd"
      HAVING COALESCE(SUM(uwt."signedValue"), 0) > 0
      ORDER BY "balanceUsd" DESC
    `);

    return (holdings as any).map((holding: any) => ({
      coinSymbol: holding.coinSymbol || 'UNKNOWN',
      balance: parseFloat(holding.balance).toFixed(8),
      balanceUsd: parseFloat(holding.balanceUsd).toLocaleString('en-US', {
        minimumFractionDigits: 2,
      }),
    }));
  }

  /**
   * Get wallet and funds summary including total assets, hot wallet balance, cold storage balance,
   * current USD value, and total platform AUM
   */
  async getWalletFundsSummary(): Promise<WalletFundsSummaryDto> {
    // Get all wallets with their transactions and coin information
    const wallets = await this.prisma.userWallet.findMany({
      where: {
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            symbol: true,
            priceUsd: true,
          },
        },
        UserWalletTransaction: {
          where: {
            deletedAt: null,
          },
          select: {
            signedValue: true,
            isAddition: true,
          },
        },
      },
    });

    // Calculate balances by wallet kind
    let hotWalletBalance = 0;
    let coldStorageBalance = 0;
    const coinBalances = new Map<string, { balance: number; priceUsd: number }>();

    // Process each wallet
    for (const wallet of wallets) {
      // Calculate wallet balance from transactions
      const walletBalance = wallet.UserWalletTransaction.reduce(
        (sum, transaction) => {
          return sum + parseFloat(transaction.signedValue?.toString() || '0');
        },
        0,
      );

      // Add to coin balances for total asset calculation
      const coinSymbol = wallet.Coins?.symbol || 'UNKNOWN';
      const priceUsd = parseFloat(wallet.Coins?.priceUsd || '0');
      
      if (!coinBalances.has(coinSymbol)) {
        coinBalances.set(coinSymbol, { balance: 0, priceUsd });
      }
      
      const coinData = coinBalances.get(coinSymbol)!;
      coinData.balance += walletBalance;

      // Categorize by wallet kind
      if (wallet.kind === 'HOT') {
        hotWalletBalance += walletBalance * priceUsd;
      } else if (wallet.kind === 'COLD') {
        coldStorageBalance += walletBalance * priceUsd;
      }
    }

    // Calculate total assets in USD
    let totalAssets = 0;
    for (const [_, coinData] of coinBalances) {
      totalAssets += coinData.balance * coinData.priceUsd;
    }

    // Format values as strings with 2 decimal places
    const totalAssetsUsd = totalAssets.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    
    const hotWalletBalanceUsd = hotWalletBalance.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    
    const coldStorageBalanceUsd = coldStorageBalance.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return {
      totalAssetsUsd,
      hotWalletBalanceUsd,
      coldStorageBalanceUsd,
      currentUsdValue: totalAssetsUsd,
      totalPlatformAumUsd: totalAssetsUsd,
    };
  }
}
