import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  TransactionLogsExtQueryDto,
  TransactionLogExtDto,
  PaginatedTransactionLogsExtDto,
} from '../dto/transaction-logs-ext.dto';
// Remove the Prisma import since we can't use the typed version without regenerating

@Injectable()
export class TransactionLogsNewService {
  constructor(private prisma: PrismaService) { }

  /**
   * Get paginated transaction logs with filtering
   */
  async getTransactionLogs(
    queryDto: TransactionLogsExtQueryDto,
  ): Promise<PaginatedTransactionLogsExtDto> {
    const {
      page = 1,
      limit = 20,
      startDate,
      endDate,
      userId,
      currency,
      status,
      transactionType,
      minAmount,
      maxAmount,
      referenceId,
    } = queryDto;

    // Handle limit = 0 for "get all records" - no pagination
    const shouldPaginate = limit !== 0;
    const skip = shouldPaginate ? (page - 1) * limit : 0;
    const take = shouldPaginate ? limit : undefined;

    // Build where clause based on filters
    const whereClause: any = {
      // Note: The transaction_logs table doesn't seem to have a deletedAt field
    };

    // Date range filter
    if (startDate || endDate) {
      whereClause.created_at = {};
      if (startDate) {
        whereClause.created_at.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.created_at.lte = new Date(endDate);
      }
    }

    // User ID filter
    if (userId) {
      whereClause.userId = userId;
    }

    // Currency filter
    if (currency) {
      whereClause.currency = {
        contains: currency,
        mode: 'insensitive',
      };
    }

    // Status filter
    if (status) {
      whereClause.status = status;
    }

    // Transaction type filter
    if (transactionType) {
      whereClause.transactionType = transactionType;
    }

    // Reference ID filter
    if (referenceId) {
      whereClause.referenceId = {
        contains: referenceId,
        mode: 'insensitive',
      };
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

    const [transactionLogs, total] = await Promise.all([
      this.prisma.transaction_logs.findMany({
        where: whereClause,
        orderBy: {
          created_at: 'desc',
        },
        skip,
        take,
      }),
      this.prisma.transaction_logs.count({
        where: whereClause,
      }),
    ]);

    const mappedTransactionLogs: TransactionLogExtDto[] = transactionLogs.map((log) => ({
      id: log.id,
      userId: log.userId,
      sourceWalletId: log.sourceWalletId || undefined,
      destinationWalletId: log.destinationWalletId || undefined,
      amount: parseFloat(log.amount.toString()),
      currency: log.currency,
      transactionType: log.transactionType,
      status: log.status,
      fee: log.fee ? parseFloat(log.fee.toString()) : undefined,
      referenceId: log.referenceId || undefined,
      description: log.description || undefined,
      timestamp: log.created_at!,
    }));

    // For non-paginated results (limit = 0), return all data with special pagination metadata
    if (!shouldPaginate) {
      return {
        data: mappedTransactionLogs,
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
      data: mappedTransactionLogs,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}