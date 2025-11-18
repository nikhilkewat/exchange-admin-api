import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Request, Response } from 'express';

export interface AuditLogEntry {
  userId?: string;
  action: string;
  method: string;
  url: string;
  userAgent?: string;
  ipAddress?: string;
  statusCode?: number;
  requestBody?: string;
  responseBody?: string;
  responseTime?: number;
  timestamp: Date;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Log an action to the audit trail
   */
  async logAction(entry: AuditLogEntry): Promise<void> {
    try {
      // Log to database
      await this.prisma.auditLog.create({
        data: {
          userId: entry.userId,
          action: entry.action,
          method: entry.method,
          url: entry.url,
          userAgent: entry.userAgent,
          ipAddress: entry.ipAddress,
          statusCode: entry.statusCode,
          requestBody: entry.requestBody,
          responseBody: entry.responseBody,
          responseTime: entry.responseTime,
          timestamp: entry.timestamp,
        },
      });

      // Also log to console for immediate visibility
      this.logger.log(`AUDIT: ${JSON.stringify(entry)}`);
    } catch (error) {
      this.logger.error('Failed to log audit action:', error);
    }
  }

  /**
   * Get audit logs with pagination
   */
  async getAuditLogs(page: number = 1, limit: number = 10): Promise<any> {
    // Ensure page and limit are valid numbers
    const validPage = Math.max(1, Math.floor(isNaN(page) ? 1 : page));
    const validLimit = Math.min(100, Math.max(1, Math.floor(isNaN(limit) ? 10 : limit))); // Cap at 100 for performance
    
    const skip = (validPage - 1) * validLimit;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: validLimit, // This will now always be a number
        orderBy: {
          timestamp: 'desc',
        },
        include: {
          Users: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      this.prisma.auditLog.count(),
    ]);

    return {
      data: logs,
      total,
      page: validPage,
      limit: validLimit,
      totalPages: Math.ceil(total / validLimit),
    };
  }

  /**
   * Get audit logs for a specific user
   */
  async getUserAuditLogs(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<any> {
    // Ensure page and limit are valid numbers
    const validPage = Math.max(1, Math.floor(isNaN(page) ? 1 : page));
    const validLimit = Math.min(100, Math.max(1, Math.floor(isNaN(limit) ? 10 : limit))); // Cap at 100 for performance
    
    const skip = (validPage - 1) * validLimit;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where: {
          userId,
        },
        skip,
        take: validLimit, // This will now always be a number
        orderBy: {
          timestamp: 'desc',
        },
      }),
      this.prisma.auditLog.count({
        where: {
          userId,
        },
      }),
    ]);

    return {
      data: logs,
      total,
      page: validPage,
      limit: validLimit,
      totalPages: Math.ceil(total / validLimit),
    };
  }
}