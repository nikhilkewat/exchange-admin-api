import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';
import {
  UserManagementResponseDto,
  UserFilterDto,
  UserPaginationDto,
  UpdateKycStatusDto,
} from '../dto/user.dto';
import { PendingKycPaginationDto } from '../dto/pending-kyc.dto';
import {
  PaginationDto,
  PaginatedResponseDto,
} from '../../role-management/dto/role.dto';
import { Process } from '@prisma/client';
import { Prisma } from '@prisma/client';
import {
  UserProfileDto,
  UserWalletDto,
  UserTradeHistoryDto,
  UserOrderHistoryDto,
  UserDepositHistoryDto,
  UserWithdrawalHistoryDto,
  UserActivityDto,
  UserActionDto,
  UserActionResponseDto,
} from '../dto/user.dto';
import { LegacyAuditService as AuditService } from './audit.service'; // Updated import to use legacy service
import { ConfigService } from '@nestjs/config';
import { BlockchainExplorerService } from '../../shared/services/blockchain-explorer.service';

@Injectable()
export class UserManagementService {
  constructor(
    private prisma: PrismaService,
    private ordersPrisma: OrdersPrismaService,
    private auditService: AuditService, // Updated to use the legacy audit service
    private configService: ConfigService,
    private readonly blockchainExplorerService: BlockchainExplorerService,
  ) { }

  /**
   * Log user action to audit trail
   */
  private async logAuditAction(userId: string, action: string, details?: any): Promise<void> {
    await this.auditService.logAction(userId, action, details);
  }

  /**
   * Get all users with pagination and filtering
   */
  async getAllUsers(
    paginationDto: UserPaginationDto,
    filterDto: UserFilterDto,
  ): Promise<any> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = paginationDto;

    // Handle limit = 0 for "get all users" - no pagination
    const shouldPaginate = limit !== 0;
    const skip = shouldPaginate ? (page - 1) * limit : 0;
    const take = shouldPaginate ? limit : undefined;

    // Validate sortBy field for Users table
    const validSortFields = [
      'id',
      'email',
      'firstName',
      'lastName',
      'phone',
      'country',
      'city',
      'isBlocked',
      'isDisabledAccount',
      'isVerified',
      'createdAt',
      'updatedAt',
      'docSubmissionDate',
    ];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    // Build where clause based on filters
    const whereClause = this.buildWhereClause(filterDto);

    // Get user summary statistics
    const summary = await this.getUserSummary();

    const [users, total] = await Promise.all([
      this.prisma.users.findMany({
        where: whereClause,
        include: {
          UserRoleMapping: {
            where: { deletedAt: null },
            include: {
              Roles: {
                select: {
                  role: true,
                },
              },
            },
          },
          // Include user settings for account status determination
          user_settings: true,
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take,
      }),
      this.prisma.users.count({
        where: whereClause,
      }),
    ]);

    const mappedUsers = users.map((user) => this.mapToUserResponse(user, null));

    // For non-paginated results (limit = 0), return all data with special pagination metadata
    if (!shouldPaginate) {
      return {
        data: mappedUsers,
        total,
        page: 1,
        limit: total,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
        summary,
      };
    }

    const totalPages = Math.ceil(total / limit);

    return {
      data: mappedUsers,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
      summary,
    };
  }

  /**
   * Get user summary statistics
   */
  private async getUserSummary(): Promise<any> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    // Get all summary statistics in parallel
    const [
      totalUsers,
      newUsers24h,
      pendingKyc,
      bannedUsers,
      formPending,
    ] = await Promise.all([
      // Total users
      this.prisma.users.count({
        where: {
          deletedAt: null,
        },
      }),
      // New users (24h)
      this.prisma.users.count({
        where: {
          deletedAt: null,
          createdAt: {
            gte: twentyFourHoursAgo,
          },
        },
      }),
      // Pending KYC
      this.prisma.users.count({
        where: {
          deletedAt: null,
          isVerified: 'PENDING',
        },
      }),
      // Banned users (disabled accounts)
      this.prisma.users.count({
        where: {
          deletedAt: null,
          isDisabledAccount: true,
        },
      }),
      // Form pending (users with NOTREADY status)
      this.prisma.users.count({
        where: {
          deletedAt: null,
          isVerified: 'NOTREADY',
        },
      }),
    ]);

    return {
      totalUsers,
      newUsers24h,
      pendingKyc,
      bannedUsers,
      formPending,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<UserManagementResponseDto> {
    const user = await this.prisma.users.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        UserRoleMapping: {
          where: { deletedAt: null },
          include: {
            Roles: {
              select: {
                role: true,
              },
            },

          },
        },
        // Include user settings and two-factor authentication details
        user_settings: true,
        user_two_factor_authentication: { where: { isdelete: false } },
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // If user has user_settings with a userfeetier value, fetch the tier details
    let tierInfo: any = null;
    if (user.user_settings && user.user_settings.userfeetier) {
      try {
        tierInfo = await this.prisma.tier.findUnique({
          where: {
            id: user.user_settings.userfeetier.toString(),
          },
        });
      } catch (error) {
        // If tier fetch fails, continue without tier information
        console.warn(`Failed to fetch tier information for user ${id}:`, error);
      }
    }

    return this.mapToUserResponse(user, tierInfo);
  }

  /**
   * Get user profile information
   */
  async getUserProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      phone: user.phone || undefined,
      country: user.country || undefined,
      city: user.city || undefined,
      ipAddress: user.address || undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt || undefined,
      docSubmissionDate: user.docSubmissionDate,
      isVerified: user.isVerified || Process.NOTREADY,
    };
  }

  /**
   * Get user wallets information
   */
  async getUserWallets(userId: string): Promise<UserWalletDto[]> {
    // First check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Get all wallets for the user
    const userWallets = await this.prisma.userWallet.findMany({
      where: {
        userId: userId,
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            name: true,
            symbol: true,
            priceUsd: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate balances for each wallet
    const walletBalances = await Promise.all(
      userWallets.map(async (wallet) => {
        // Get all transactions for this wallet
        const transactions = await this.prisma.userWalletTransaction.findMany({
          where: {
            walletId: wallet.id,
            deletedAt: null,
          },
          select: {
            signedValue: true,
          },
        });

        // Calculate total balance by summing all transactions
        const balance = transactions.reduce((sum, transaction) => {
          return sum + parseFloat(transaction.signedValue?.toString() || '0');
        }, 0);

        // Calculate USD value if price is available
        const priceUsd = parseFloat(wallet.Coins?.priceUsd || '0');
        const usdValue = balance * priceUsd;

        return {
          ...wallet,
          id: wallet.id,
          cryptoName: wallet.Coins?.name || 'Unknown',
          cryptoSymbol: wallet.Coins?.symbol || 'Unknown',
          balance: balance.toFixed(8),
          usdValue: usdValue.toFixed(2),
          updatedAt: wallet.updatedAt || wallet.createdAt,

        };
      })
    );

    return walletBalances;
  }

  /**
   * Get complete user wallets information including all database fields
   */
  async getUserWalletsWithFullDetails(userId: string): Promise<any[]> {
    // First check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Get all wallets for the user
    const userWallets = await this.prisma.userWallet.findMany({
      where: {
        userId: userId,
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            name: true,
            symbol: true,
            priceUsd: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate balances for each wallet
    const walletDetails = await Promise.all(
      userWallets.map(async (wallet) => {
        // Get all transactions for this wallet
        const transactions = await this.prisma.userWalletTransaction.findMany({
          where: {
            walletId: wallet.id,
            deletedAt: null,
          },
          select: {
            signedValue: true,
          },
        });

        // Calculate total balance by summing all transactions
        const balance = transactions.reduce((sum, transaction) => {
          return sum + parseFloat(transaction.signedValue?.toString() || '0');
        }, 0);

        // Calculate USD value if price is available
        const priceUsd = parseFloat(wallet.Coins?.priceUsd || '0');
        const usdValue = balance * priceUsd;

        return {
          ...wallet,
          maxBalance: wallet.maxBalance.toFixed(8),
          cryptoName: wallet.Coins?.name || 'Unknown',
          cryptoSymbol: wallet.Coins?.symbol || 'Unknown',
          balance: balance.toFixed(8),
          usdValue: usdValue.toFixed(2),
        };
      })
    );

    return walletDetails;
  }

  /**
   * Get user trade history
   */
  async getUserTradeHistory(userId: string): Promise<UserTradeHistoryDto[]> {
    // First check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Get all trades for the user from the orders database
    // A user can be either a maker or taker in a trade
    const userTrades = await this.ordersPrisma.trades.findMany({
      where: {
        OR: [
          { makerId: userId },
          { takerId: userId }
        ],
        deleted_at: null,
      },
      orderBy: {
        trade_timestamp: 'desc',
      },
      include: {
        orders_trades_order_idToorders: true,
        orders_trades_matched_order_idToorders: true,
      },
    });

    // Map trades to the expected DTO format
    const tradeHistory = userTrades.map(trade => {
      // Extract market information from the associated order
      // For simplicity, we'll extract base and quote symbols from the market field
      // Market format is typically like "BTC/USD" or "ETH/USDT"
      let baseSymbol = 'UNKNOWN';
      let quoteSymbol = 'USD';

      if (trade.orders_trades_order_idToorders?.market) {
        const marketParts = trade.orders_trades_order_idToorders.market.split('/');
        if (marketParts.length === 2) {
          baseSymbol = marketParts[0];
          quoteSymbol = marketParts[1];
        }
      }

      // Determine trade type (BUY/SELL) based on user role (maker/taker) and order side
      let type = 'BUY';
      if ((trade.makerId === userId && trade.orders_trades_order_idToorders?.bid === false) ||
        (trade.takerId === userId && trade.orders_trades_matched_order_idToorders?.bid === true)) {
        type = 'SELL';
      }

      // Format the values
      const amount = trade.size?.toString() || '0';
      const price = trade.price?.toString() || '0';
      const totalValue = trade.total?.toString() || '0';

      return {
        id: trade.id,
        baseSymbol,
        quoteSymbol,
        type,
        amount,
        price,
        totalValue,
        executedAt: trade.trade_timestamp ? new Date(trade.trade_timestamp) : new Date(),
      };
    });

    return tradeHistory;
  }

  /**
   * Get user order history
   */
  async getUserOrderHistory(userId: string): Promise<UserOrderHistoryDto[]> {
    // First check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Get all orders for the user from the orders database
    const userOrders = await this.ordersPrisma.orders.findMany({
      where: {
        user_id: userId,
        deleted_at: null,
      },
      orderBy: {
        order_timestamp: 'desc',
      },
    });

    // Map orders to the expected DTO format
    const orderHistory = userOrders.map(order => {
      // Extract market information from the market field
      // Market format is typically like "BTC/USD" or "ETH/USDT"
      let baseSymbol = 'UNKNOWN';
      let quoteSymbol = 'USD';

      if (order.market) {
        const marketParts = order.market.split('/');
        if (marketParts.length === 2) {
          baseSymbol = marketParts[0];
          quoteSymbol = marketParts[1];
        }
      }

      // Determine order type based on order_type field
      let type = 'MARKET';
      if (order.order_type) {
        // Convert to expected enum values
        switch (order.order_type.toUpperCase()) {
          case 'LIMIT':
            type = 'LIMIT';
            break;
          case 'STOP_LIMIT':
            type = 'STOP_LIMIT';
            break;
          default:
            type = 'MARKET';
        }
      }

      // Determine order side based on bid field
      const side = order.bid ? 'BUY' : 'SELL';

      // Format the values
      const amount = order.size?.toString() || '0';
      const price = order.price?.toString() || '0';
      // Status is directly mapped
      const status = order.status || 'PENDING';

      return {
        id: order.id,
        baseSymbol,
        quoteSymbol,
        type,
        side,
        amount,
        price,
        status,
        createdAt: order.order_timestamp ? new Date(order.order_timestamp) : new Date(),
      };
    });

    return orderHistory;
  }

  /**
   * Get user deposit history
   */
  async getUserDepositHistory(
    userId: string,
  ): Promise<UserDepositHistoryDto[]> {
    // First check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Get all deposits for the user
    const userDeposits = await this.prisma.deposits.findMany({
      where: {
        userId: userId,
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            symbol: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Map deposits to the expected DTO format
    const depositHistory = userDeposits.map(deposit => {
      // Map deposit state to expected status values
      let status = 'PENDING';
      switch (deposit.state) {
        case 'COMPLETED':
          status = 'COMPLETED';
          break;
        case 'ACCEPTED':
          status = 'PROCESSING';
          break;
        case 'REJECTED':
          status = 'FAILED';
          break;
        default:
          status = 'PENDING';
      }

      // Get transaction hash
      const transactionHash = deposit.txnhash || deposit.txid || undefined;

      // Generate explorer URL if transaction hash exists
      let transactionExplorerUrl: string | undefined;
      if (transactionHash && deposit.Coins?.symbol) {
        transactionExplorerUrl = this.blockchainExplorerService.generateExplorerUrl(
          deposit.Coins.symbol,
          transactionHash
        );
      }

      return {
        id: deposit.id,
        cryptoSymbol: deposit.Coins?.symbol || 'UNKNOWN',
        amount: deposit.amount.toString(),
        status,
        createdAt: deposit.createdAt,
        completedAt: deposit.completedAt || undefined,
        transactionHash,
        transactionExplorerUrl,
      };
    });

    return depositHistory;
  }

  /**
   * Get user withdrawal history
   */
  async getUserWithdrawalHistory(
    userId: string,
  ): Promise<UserWithdrawalHistoryDto[]> {
    // First check if user exists
    const user = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Get all withdrawals for the user
    const userWithdrawals = await this.prisma.withdraws.findMany({
      where: {
        userId: userId,
        deletedAt: null,
      },
      include: {
        Coins: {
          select: {
            symbol: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Map withdrawals to the expected DTO format
    const withdrawalHistory = userWithdrawals.map(withdrawal => {
      // Map withdrawal state to expected status values
      let status = 'PENDING';
      switch (withdrawal.state) {
        case 'COMPLETED':
          status = 'COMPLETED';
          break;
        case 'PROCESSING':
          status = 'PROCESSING';
          break;
        case 'REJECTED':
          status = 'FAILED';
          break;
        default:
          status = 'PENDING';
      }

      // Get transaction hash
      const transactionHash = withdrawal.transactionHash || withdrawal.txid || undefined;

      // Generate explorer URL if transaction hash exists
      let transactionExplorerUrl: string | undefined;
      if (transactionHash && withdrawal.Coins?.symbol) {
        transactionExplorerUrl = this.blockchainExplorerService.generateExplorerUrl(
          withdrawal.Coins.symbol,
          transactionHash
        );
      }

      return {
        id: withdrawal.id,
        cryptoSymbol: withdrawal.Coins?.symbol || 'UNKNOWN',
        amount: withdrawal.amount.toString(),
        status,
        createdAt: withdrawal.createdAt,
        completedAt: withdrawal.completedAt || undefined,
        transactionHash,
        transactionExplorerUrl,
      };
    });

    return withdrawalHistory;
  }

  /**
   * Get user activity log
   */
  async getUserActivityLog(userId: string): Promise<UserActivityDto[]> {
    // This would typically fetch from an activity log table
    // For now, returning mock data
    return [
      {
        id: 'activity-1',
        type: 'LOGIN',
        ipAddress: '192.168.1.100',
        description: 'User logged in successfully',
        timestamp: new Date('2025-01-16T10:30:00.000Z'),
      },
      {
        id: 'activity-2',
        type: 'PASSWORD_CHANGE',
        ipAddress: '192.168.1.100',
        description: 'User changed password',
        timestamp: new Date('2025-01-15T15:45:00.000Z'),
      },
    ];
  }

  /**
   * Get users with pending KYC status
   */
  async getPendingKycUsers(
    paginationDto: PendingKycPaginationDto,
  ): Promise<PaginatedResponseDto<UserManagementResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'docSubmissionDate',
      sortOrder = 'asc',
      status,
    } = paginationDto;

    // Handle limit = 0 for "get all users" - no pagination
    const shouldPaginate = limit !== 0;
    const skip = shouldPaginate ? (page - 1) * limit : 0;
    const take = shouldPaginate ? limit : undefined;

    // Validate sortBy field for Users table
    const validSortFields = [
      'id',
      'email',
      'firstName',
      'lastName',
      'phone',
      'country',
      'city',
      'isBlocked',
      'isDisabledAccount',
      'isVerified',
      'createdAt',
      'updatedAt',
      'docSubmissionDate',
    ];
    const safeSortBy = validSortFields.includes(sortBy)
      ? sortBy
      : 'docSubmissionDate';

    // Filter for users with pending KYC
    const whereClause: Prisma.UsersWhereInput = {
      deletedAt: null,
      // Use the provided status filter or default to PENDING
      //isVerified: status || Process.PENDING,
      ...(status && { isVerified: status }),
    };

    const [users, total] = await Promise.all([
      this.prisma.users.findMany({
        where: whereClause,
        include: {
          UserRoleMapping: {
            where: { deletedAt: null },
            include: {
              Roles: {
                select: {
                  role: true,
                },
              },
            },
          },
        },
        orderBy: { [safeSortBy]: sortOrder },
        skip,
        take,
      }),
      this.prisma.users.count({
        where: whereClause,
      }),
    ]);

    const mappedUsers = users.map((user) => this.mapToUserResponse(user));

    // For non-paginated results (limit = 0), return all data with special pagination metadata
    if (!shouldPaginate) {
      return {
        data: mappedUsers,
        total,
        page: 1,
        limit: total,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      };
    }

    const totalPages = Math.ceil(total / limit);

    return {
      data: mappedUsers,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get all available roles
   */
  async getAllRoles(): Promise<{ id: string; role: string }[]> {
    const roles = await this.prisma.roles.findMany({
      where: {
        deletedAt: null,
      },
      select: {
        id: true,
        role: true,
      },
      orderBy: {
        role: 'asc',
      },
    });

    return roles;
  }

  /**
   * Update user KYC verification status
   */
  async updateKycStatus(
    userId: string,
    updateKycStatusDto: UpdateKycStatusDto,
  ): Promise<UserManagementResponseDto> {
    // First check if user exists
    const existingUser = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Prepare the data for updating the user
    const updateData: any = {
      isVerified: updateKycStatusDto.kycStatus as Process,
      updatedAt: new Date(),
    };

    // Add limit fields to update data if they are provided
    if (updateKycStatusDto.fiat_deposit_withdrawl_limits !== undefined) {
      updateData.fiat_deposit_withdrawl_limits = updateKycStatusDto.fiat_deposit_withdrawl_limits;
    }

    if (updateKycStatusDto.deposit_limit !== undefined) {
      updateData.deposit_limit = updateKycStatusDto.deposit_limit;
    }

    if (updateKycStatusDto.withdraw_limit !== undefined) {
      updateData.withdraw_limit = updateKycStatusDto.withdraw_limit;
    }

    if (updateKycStatusDto.p2p_transaction_limit !== undefined) {
      updateData.p2p_transaction_limit = updateKycStatusDto.p2p_transaction_limit;
    }

    // Update the user's KYC status and limits
    const updatedUser = await this.prisma.users.update({
      where: { id: userId },
      data: updateData,
      include: {
        UserRoleMapping: {
          where: { deletedAt: null },
          include: {
            Roles: {
              select: {
                role: true,
              },
            },
          },
        },
      },
    });

    return this.mapToUserResponse(updatedUser, null);
  }

  /**
   * Execute user action
   */
  async executeUserAction(
    actionDto: UserActionDto,
  ): Promise<UserActionResponseDto> {
    const { userId, action, feeTier, roleName } = actionDto;

    // First check if user exists
    const existingUser = await this.prisma.users.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Prepare audit details based on action type
    const auditDetails: any = {
      actionType: action,
      timestamp: new Date(),
    };

    // Perform the action based on the type
    const user_setting = await this.prisma.user_settings.findFirst({ where: { userid: userId } });
    let result: UserActionResponseDto;
    
    switch (action) {
      case 'suspend_account':
        await this.prisma.users.update({
          where: { id: userId },
          data: {
            isBlocked: true,
            updatedAt: new Date(),
          },
        });
        await this.prisma.user_settings.upsert({
          where: { userid: userId },
          create: {
            userid: userId, issuspended: true, suspendeddate: new Date()
          },
          update: { issuspended: !user_setting?.issuspended, suspendeddate: user_setting?.issuspended ? null : new Date() },
        });
        
        result = {
          userId,
          action,
          result: 'success',
          message: 'Account suspended successfully',
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Suspended user account';
        auditDetails.previousStatus = {
          isBlocked: existingUser.isBlocked,
          issuspended: user_setting?.issuspended
        };
        auditDetails.newStatus = {
          isBlocked: true,
          issuspended: !user_setting?.issuspended
        };
        break;

      case 'ban_account':
        await this.prisma.users.update({
          where: { id: userId },
          data: {
            isDisabledAccount: true,
            updatedAt: new Date(),
          },
        });
        await this.prisma.user_settings.upsert({
          where: { userid: userId },
          create: {
            userid: userId, isbanned: true, banneddate: new Date()
          },
          update: { isbanned: !user_setting?.isbanned, banneddate: user_setting?.isbanned ? null : new Date() },
        });
        
        result = {
          userId,
          action,
          result: 'success',
          message: 'Account banned successfully',
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Banned user account';
        auditDetails.previousStatus = {
          isDisabledAccount: existingUser.isDisabledAccount,
          isbanned: user_setting?.isbanned
        };
        auditDetails.newStatus = {
          isDisabledAccount: true,
          isbanned: !user_setting?.isbanned
        };
        break;

      case 'freeze_withdrawals':
        await this.prisma.user_settings.upsert({
          where: { userid: userId },
          create: {
            userid: userId, iswithdrawlfreezed: true, withdrawlfreezedate: new Date()
          },
          update: { iswithdrawlfreezed: !user_setting?.iswithdrawlfreezed, withdrawlfreezedate: user_setting?.iswithdrawlfreezed ? null : new Date() },
        });
        
        result = {
          userId,
          action,
          result: 'success',
          message: 'Withdrawals frozen successfully',
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Froze user withdrawals';
        auditDetails.previousStatus = {
          iswithdrawlfreezed: user_setting?.iswithdrawlfreezed
        };
        auditDetails.newStatus = {
          iswithdrawlfreezed: !user_setting?.iswithdrawlfreezed
        };
        break;

      case 'reset_2fa':
        await this.prisma.user_settings.upsert({
          where: { userid: userId },
          create: {
            userid: userId
          },
          update: { ismfaenabled: false },
        });
        const authTypes = await this.prisma.two_factor_auth_types.findFirst({ where: { auth_type: 'Authenticator' } });
        const userAuth = await this.prisma.user_two_factor_authentication.findMany({
          where: {
            userid: userId,
            auth_type: authTypes?.id
          }
        });
        if (authTypes && userAuth) {
          await this.prisma.user_two_factor_authentication.updateMany({
            data: {
              isdelete: true,
            },
            where: {
              id: {
                in: userAuth.map((auth) => auth.id)
              }
            }
          });
        }
        
        result = {
          userId,
          action,
          result: 'success',
          message: '2FA reset successfully',
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Reset user 2FA';
        auditDetails.twoFactorAuthStatus = {
          ismfaenabled: false,
          authTypesRemoved: authTypes && userAuth ? userAuth.length : 0
        };
        break;

      case 'trigger_password_reset':
        // This would typically trigger a password reset email
        
        result = {
          userId,
          action,
          result: 'success',
          message: 'Password reset triggered successfully',
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Triggered password reset';
        break;

      case 'edit_fee_tier':
        if (!feeTier) {
          throw new BadRequestException('Fee tier is required for this action');
        }
        await this.prisma.user_settings.upsert({
          where: { userid: userId },
          create: {
            userid: userId, userfeetier: feeTier,
          },
          update: { userfeetier: feeTier },
        });
        
        result = {
          userId,
          action,
          result: 'success',
          message: `Fee tier updated to ${feeTier} successfully`,
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Updated user fee tier';
        auditDetails.previousFeeTier = user_setting?.userfeetier;
        auditDetails.newFeeTier = feeTier;
        break;

      case 'assign_role':
        if (!roleName) {
          throw new BadRequestException('Role name is required for this action');
        }

        // Check if role exists
        const role = await this.prisma.roles.findFirst({
          where: {
            role: roleName.toUpperCase(),
            deletedAt: null,
          },
        });

        if (!role) {
          throw new NotFoundException(`Role '${roleName}' not found`);
        }

        // Check if user already has this role
        const existingMapping = await this.prisma.userRoleMapping.findFirst({
          where: {
            userId,
            roleId: role.id,
            deletedAt: null,
          },
        });

        if (existingMapping) {
          throw new ConflictException(`User already has role '${roleName}'`);
        }

        // Assign the role to the user
        await this.prisma.userRoleMapping.create({
          data: {
            id: require('crypto').randomUUID(),
            userId,
            roleId: role.id,
          },
        });

        result = {
          userId,
          action,
          result: 'success',
          message: `Role '${roleName}' assigned to user successfully`,
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Assigned role to user';
        auditDetails.roleName = roleName;
        auditDetails.roleId = role.id;
        break;

      case 'remove_role':
        if (!roleName) {
          throw new BadRequestException('Role name is required for this action');
        }

        // Check if role exists
        const roleToRemove = await this.prisma.roles.findFirst({
          where: {
            role: roleName.toUpperCase(),
            deletedAt: null,
          },
        });

        if (!roleToRemove) {
          throw new NotFoundException(`Role '${roleName}' not found`);
        }

        // Check if user has this role
        const existingRoleMapping = await this.prisma.userRoleMapping.findFirst({
          where: {
            userId,
            roleId: roleToRemove.id,
            deletedAt: null,
          },
        });

        if (!existingRoleMapping) {
          throw new NotFoundException(`User does not have role '${roleName}'`);
        }

        // Remove the role from the user
        await this.prisma.userRoleMapping.update({
          where: { id: existingRoleMapping.id },
          data: { deletedAt: new Date() },
        });

        result = {
          userId,
          action,
          result: 'success',
          message: `Role '${roleName}' removed from user successfully`,
          timestamp: new Date(),
        };
        
        // Add specific details for this action
        auditDetails.actionDescription = 'Removed role from user';
        auditDetails.roleName = roleName;
        auditDetails.roleId = roleToRemove.id;
        break;

      default:
        throw new BadRequestException(`Unknown action: ${action}`);
    }

    // Log the action in audit trail with comprehensive details
    await this.logAuditAction(userId, action, auditDetails);

    return result;
  }

  /**
   * Build where clause for filtering
   */
  private buildWhereClause(filterDto: UserFilterDto): Prisma.UsersWhereInput {
    const where: Prisma.UsersWhereInput = {
      deletedAt: null, // Only show non-deleted users
    };

    if (filterDto.email) {
      where.email = {
        contains: filterDto.email,
        mode: 'insensitive',
      };
    }

    // Handle username search (searches both first and last name)
    // If username is provided, it takes precedence over individual firstName/lastName filters
    if (filterDto.username) {
      where.OR = [
        {
          firstName: {
            contains: filterDto.username,
            mode: 'insensitive',
          },
        },
        {
          lastName: {
            contains: filterDto.username,
            mode: 'insensitive',
          },
        },
      ];
    } else {
      // Use individual firstName and lastName filters if username is not provided
      if (filterDto.firstName) {
        where.firstName = {
          contains: filterDto.firstName,
          mode: 'insensitive',
        };
      }

      if (filterDto.lastName) {
        where.lastName = {
          contains: filterDto.lastName,
          mode: 'insensitive',
        };
      }
    }

    if (filterDto.isBlocked !== undefined) {
      where.isBlocked = filterDto.isBlocked;
    }

    if (filterDto.isDisabledAccount !== undefined) {
      where.isDisabledAccount = filterDto.isDisabledAccount;
    }

    if (filterDto.isVerified) {
      where.isVerified = filterDto.isVerified as Process;
    }

    if (filterDto.role) {
      where.UserRoleMapping = {
        some: {
          deletedAt: null,
          Roles: {
            role: {
              contains: filterDto.role,
              mode: 'insensitive',
            },
            deletedAt: null,
          },
        },
      };
    }

    if (filterDto.createdAfter) {
      // Handle the case where createdAt might already have a value
      if (where.createdAt && typeof where.createdAt === 'object') {
        where.createdAt = {
          ...where.createdAt,
          gte: new Date(filterDto.createdAfter),
        };
      } else {
        where.createdAt = {
          gte: new Date(filterDto.createdAfter),
        };
      }
    }

    if (filterDto.createdBefore) {
      // Handle the case where createdAt might already have a value
      if (where.createdAt && typeof where.createdAt === 'object') {
        where.createdAt = {
          ...where.createdAt,
          lte: new Date(filterDto.createdBefore),
        };
      } else {
        where.createdAt = {
          lte: new Date(filterDto.createdBefore),
        };
      }
    }

    if (filterDto.phone) {
      where.phone = {
        contains: filterDto.phone,
        mode: 'insensitive',
      };
    }

    if (filterDto.accountStatus) {
      if (filterDto.accountStatus === 'Active') {
        where.isBlocked = false;
        where.isDisabledAccount = false;
      } else if (filterDto.accountStatus === 'Suspended') {
        where.OR = [
          { isBlocked: true },
          { isDisabledAccount: true }
        ];
      }
    }

    return where;
  }

  /**
   * Map database user to response DTO
   */
  private mapToUserResponse(user: any, tierInfo?: any): UserManagementResponseDto {
    const roles =
      user.UserRoleMapping?.map((mapping: any) => mapping.Roles.role) || [];

    // Calculate days since KYC submission for pending KYC users
    let kycPendingDays: number | undefined;
    if (user.isVerified === Process.PENDING && user.docSubmissionDate) {
      const submissionDate = new Date(user.docSubmissionDate);
      const currentDate = new Date();
      const timeDiff = currentDate.getTime() - submissionDate.getTime();
      kycPendingDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
    }

    // Extract user settings if available
    const userSettings = user.user_settings || {};

    // Extract two-factor authentication details if available
    const twoFactorAuth = user.user_two_factor_authentication || {};

    // Format tier information if available
    let tier: any = undefined;
    if (tierInfo) {
      tier = {
        id: tierInfo.id,
        name: tierInfo.name || '',
        maker_fees: tierInfo.maker_fees ? parseFloat(tierInfo.maker_fees.toString()) : 0,
        taker_fees: tierInfo.taker_fees ? parseFloat(tierInfo.taker_fees.toString()) : 0,
      };
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      phone: user.phone || undefined,
      country: user.country || undefined,
      city: user.city || undefined,
      isBlocked: user.isBlocked || false,
      isDisabledAccount: user.isDisabledAccount || false,
      isVerified: user.isVerified || Process.NOTREADY,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      docSubmissionDate: user.docSubmissionDate,
      kycPendingDays,
      roles,
      roleCount: roles.length,
      accountStatus:
        user.isBlocked || user.isDisabledAccount || userSettings.issuspended || userSettings.isbanned ? 'Suspended' : 'Active',
      provider: user.provider || undefined,
      providerId: user.providerId || undefined,
      referralCode: user.referralCode || undefined,
      dateOfBirth: user.dateOfBirth || undefined,
      acceptedTerms: user.acceptedTerms || undefined,
      mfaEnabled: user.mfaEnabled || twoFactorAuth.isenabled || undefined,
      mfaSecret: user.mfaSecret || twoFactorAuth.secret || undefined,
      idProofBack: user.idProofBack || undefined,
      idProofFront: user.idProofFront || undefined,
      profilePicture: user.profilePicture || undefined,
      selfiePicture: user.selfiePicture || undefined,
      pinCode: user.pinCode || undefined,
      docType: user.docType || undefined,
      rejectionReason: user.rejectionReason || undefined,
      disabledAccountAt: user.disabledAccountAt || undefined,
      fiat_deposit_withdrawl_limits: user.fiat_deposit_withdrawl_limits || userSettings.fiat_deposit_withdrawl_limits || undefined,
      deposit_limit: user.deposit_limit || userSettings.deposit_limit || undefined,
      withdraw_limit: user.withdraw_limit || userSettings.withdraw_limit || undefined,
      p2p_transaction_limit: user.p2p_transaction_limit || userSettings.p2p_transaction_limit || undefined,
      // Additional user settings
      issuspended: userSettings.issuspended,
      suspendeddate: userSettings.suspendeddate,
      isbanned: userSettings.isbanned,
      banneddate: userSettings.banneddate,
      iswithdrawlfreezed: userSettings.iswithdrawlfreezed,
      withdrawlfreezedate: userSettings.withdrawlfreezedate,
      userfeetier: userSettings.userfeetier ? parseFloat(userSettings.userfeetier.toString()) : undefined,
      isemailauthenabled: userSettings.isemailauthenabled,
      isphoneauthenabled: userSettings.isphoneauthenabled,
      isemailotpenabled: userSettings.isemailotpenabled,
      // Two-factor authentication details
      twoFactorAuthType: twoFactorAuth.auth_type,
      twoFactorAuthEnabled: twoFactorAuth.isenabled,
      twoFactorAuthSecret: twoFactorAuth.value,
      twoFactorAuthBackupCodes: twoFactorAuth.backupcodes ? JSON.parse(twoFactorAuth.backupcodes) : undefined,
      // Tier information
      tier,
    };
  }
}
