import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as Papa from 'papaparse';
import { CsvExportDto, DepositLogDto, PaginatedDepositLogsDto, PaginatedWithdrawalLogsDto, TransactionLogsQueryDto, WithdrawalLogDto } from '../dto/transaction-logs.dto';
import { BlockchainExplorerService } from '../../shared/services/blockchain-explorer.service';
import { DepositState, Prisma } from '@prisma/client';

@Injectable()
export class TransactionLogsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly blockchainExplorerService: BlockchainExplorerService,
  ) {}

  /**
   * Get paginated deposit logs with filtering
   */
  async getDepositLogs(
    queryDto: TransactionLogsQueryDto,
  ): Promise<PaginatedDepositLogsDto> {
    const {
      page = 1,
      limit = 20,
      startDate,
      endDate,
      userId,
      asset,
      status,
      minAmount,
      maxAmount,
    } = queryDto;

    // Handle limit = 0 for "get all records" - no pagination
    const shouldPaginate = limit !== 0;
    const skip = shouldPaginate ? (page - 1) * limit : 0;
    const take = shouldPaginate ? limit : undefined;

    // Build where clause based on filters
    const whereClause: Prisma.DepositsWhereInput = {
      deletedAt: null,
    };

    // Date range filter
    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.createdAt.lte = new Date(endDate);
      }
    }

    // User ID filter
    if (userId) {
      whereClause.userId = userId;
    }

    // Asset filter (coin symbol)
    if (asset) {
      whereClause.Coins = {
        symbol: {
          contains: asset,
          mode: 'insensitive',
        },
      };
    }

    // Status filter
    if (status) {
      whereClause.state = status as DepositState | undefined;
    }

    // Amount range filter - handle NaN values
    if ((minAmount !== undefined && !isNaN(minAmount)) || (maxAmount !== undefined && !isNaN(maxAmount))) {
      whereClause.amount = {};
      if (minAmount !== undefined && !isNaN(minAmount)) {
        whereClause.amount.gte = minAmount;
      }
      if (maxAmount !== undefined && !isNaN(maxAmount)) {
        whereClause.amount.lte = maxAmount;
      }
    }

    const [deposits, total] = await Promise.all([
      this.prisma.deposits.findMany({
        where: whereClause,
        include: {
          Users: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          Coins: {
            select: {
              symbol: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take,
      }),
      this.prisma.deposits.count({
        where: whereClause,
      }),
    ]);

    const mappedDeposits: DepositLogDto[] = deposits.map((deposit) => ({
      id: deposit.id,
      timestamp: deposit.createdAt,
      userId: deposit.userId,
      username: deposit.Users ? `${deposit.Users.firstName || ''} ${deposit.Users.lastName || ''}`.trim() : 'N/A',
      email: deposit.Users?.email || 'N/A',
      phone: deposit.Users?.phone || 'N/A',
      asset: deposit.Coins?.symbol || 'Unknown',
      amount: deposit.amount,
      fromAddress: deposit.address || 'N/A',
      toAddress: deposit.address || 'N/A',
      transactionHash: deposit.txnhash || deposit.txid || 'N/A',
      transactionExplorerUrl: this.blockchainExplorerService.generateExplorerUrl(deposit.Coins?.symbol || '', deposit.txnhash || deposit.txid || ''),
      status: deposit.state,
    }));

    // For non-paginated results (limit = 0), return all data with special pagination metadata
    if (!shouldPaginate) {
      return {
        data: mappedDeposits,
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
      data: mappedDeposits,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Get paginated withdrawal logs with filtering
   */
  async getWithdrawalLogs(
    queryDto: TransactionLogsQueryDto,
  ): Promise<PaginatedWithdrawalLogsDto> {
    const {
      page = 1,
      limit = 20,
      startDate,
      endDate,
      userId,
      asset,
      status,
      minAmount,
      maxAmount,
    } = queryDto;

    // Handle limit = 0 for "get all records" - no pagination
    const shouldPaginate = limit !== 0;
    const skip = shouldPaginate ? (page - 1) * limit : 0;
    const take = shouldPaginate ? limit : undefined;

    // Build where clause based on filters
    const whereClause: Prisma.WithdrawsWhereInput = {
      deletedAt: null,
    };
    whereClause.createdAt = {};
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Set to beginning of the day
      whereClause.createdAt.gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set to end of the day
      whereClause.createdAt.lte = end;
    }


    // User ID filter
    if (userId) {
      whereClause.userId = userId;
    }

    // Asset filter (coin symbol)
    if (asset) {
      whereClause.Coins = {
        symbol: {
          contains: asset,
          mode: 'insensitive',
        },
      };
    }

    // Status filter
    if (status) {
      whereClause.state = status as any;
    }

    // Amount range filter - handle NaN values
    if ((minAmount !== undefined && !isNaN(minAmount)) || (maxAmount !== undefined && !isNaN(maxAmount))) {
      whereClause.amount = {};
      if (minAmount !== undefined && !isNaN(minAmount)) {
        whereClause.amount.gte = minAmount;
      }
      if (maxAmount !== undefined && !isNaN(maxAmount)) {
        whereClause.amount.lte = maxAmount;
      }
    }

    const [withdrawals, total] = await Promise.all([
      this.prisma.withdraws.findMany({
        where: whereClause,
        include: {
          Users: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          Coins: {
            select: {
              symbol: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take,
      }),
      this.prisma.withdraws.count({
        where: whereClause,
      }),
    ]);

    const mappedWithdrawals: WithdrawalLogDto[] = withdrawals.map((withdrawal) => ({
      id: withdrawal.id,
      timestamp: withdrawal.createdAt,
      userId: withdrawal.userId,
      username: withdrawal.Users ? `${withdrawal.Users.firstName || ''} ${withdrawal.Users.lastName || ''}`.trim() : 'N/A',
      email: withdrawal.Users?.email || 'N/A',
      phone: withdrawal.Users?.phone || 'N/A',
      asset: withdrawal.Coins?.symbol || 'Unknown',
      amount: withdrawal.amount,
      fromAddress: withdrawal.sourceAddress || 'N/A',
      toAddress: withdrawal.destinationAddress || 'N/A',
      transactionHash: withdrawal.transactionHash || withdrawal.txid || 'N/A',
      transactionExplorerUrl: this.blockchainExplorerService.generateExplorerUrl(withdrawal.Coins?.symbol || '', withdrawal.transactionHash || withdrawal.txid || ''),
      status: withdrawal.state,
    }));

    // For non-paginated results (limit = 0), return all data with special pagination metadata
    if (!shouldPaginate) {
      return {
        data: mappedWithdrawals,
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
      data: mappedWithdrawals,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Export deposit logs to CSV
   */
  async exportDepositLogsToCsv(queryDto: TransactionLogsQueryDto): Promise<CsvExportDto> {
    // Get all deposit logs without pagination
    const allQueryDto = { ...queryDto, limit: 0 };
    const depositLogs = await this.getDepositLogs(allQueryDto);

    // Convert to CSV format
    const csvData = depositLogs.data.map(log => ({
      'Timestamp': log.timestamp.toISOString(),
      'User ID': log.userId,
      'Username': log.username,
      'Email': log.email,
      'Phone': log.phone,
      'Asset': log.asset,
      'Amount': log.amount,
      'From Address': log.fromAddress,
      'To Address': log.toAddress,
      'Transaction Hash': log.transactionHash,
      'Transaction Explorer URL': log.transactionExplorerUrl,
      'Status': log.status,
    }));

    const csv = Papa.unparse(csvData);
    const filename = `deposit_logs_${new Date().toISOString().split('T')[0]}.csv`;

    return {
      filename,
      content: Buffer.from(csv).toString('base64'),
    };
  }

  /**
   * Export withdrawal logs to CSV
   */
  async exportWithdrawalLogsToCsv(queryDto: TransactionLogsQueryDto): Promise<CsvExportDto> {
    // Get all withdrawal logs without pagination
    const allQueryDto = { ...queryDto, limit: 0 };
    const withdrawalLogs = await this.getWithdrawalLogs(allQueryDto);

    // Convert to CSV format
    const csvData = withdrawalLogs.data.map(log => ({
      'Timestamp': log.timestamp.toISOString(),
      'User ID': log.userId,
      'Username': log.username,
      'Email': log.email,
      'Phone': log.phone,
      'Asset': log.asset,
      'Amount': log.amount,
      'From Address': log.fromAddress,
      'To Address': log.toAddress,
      'Transaction Hash': log.transactionHash,
      'Transaction Explorer URL': log.transactionExplorerUrl,
      'Status': log.status,
    }));

    const csv = Papa.unparse(csvData);
    const filename = `withdrawal_logs_${new Date().toISOString().split('T')[0]}.csv`;

    return {
      filename,
      content: Buffer.from(csv).toString('base64'),
    };
  }
}