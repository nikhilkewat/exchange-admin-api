import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersPrismaService } from '../../prisma/orders-prisma.service';
import {
  UserActivityAnalyticsQueryDto,
  UserActivitySummaryDto,
  UserActivityDetailsDto,
  ActiveUserDetailsDto,
} from '../dto/user-activity-analytics.dto';

/**
 * Service for analyzing user activity based on orders data
 * Provides insights into unique active users over different time periods
 */
@Injectable()
export class UserActivityAnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersPrisma: OrdersPrismaService,
  ) {}

  /**
   * Get comprehensive user activity analytics for last 24 hours and last week
   */
  async getUserActivitySummary(
    queryDto: UserActivityAnalyticsQueryDto,
  ): Promise<UserActivitySummaryDto> {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get unique active users from orders for different time periods
    const [
      uniqueUsersLast24h,
      uniqueUsersLastWeek,
      totalOrdersLast24h,
      totalOrdersLastWeek,
      userDetailsLast24h,
      userDetailsLastWeek,
    ] = await Promise.all([
      this.getUniqueActiveUsers(last24Hours, now),
      this.getUniqueActiveUsers(lastWeek, now),
      this.getTotalOrders(last24Hours, now),
      this.getTotalOrders(lastWeek, now),
      this.getUserActivityDetails(last24Hours, now, queryDto.limit || 50),
      this.getUserActivityDetails(lastWeek, now, queryDto.limit || 50),
    ]);

    // Calculate growth rates
    const uniqueUsersLast24hTo48h = await this.getUniqueActiveUsers(
      new Date(now.getTime() - 48 * 60 * 60 * 1000),
      last24Hours,
    );
    const uniqueUsersLastWeekToPrevWeek = await this.getUniqueActiveUsers(
      new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      lastWeek,
    );

    const growthRate24h =
      uniqueUsersLast24hTo48h > 0
        ? ((uniqueUsersLast24h - uniqueUsersLast24hTo48h) /
            uniqueUsersLast24hTo48h) *
          100
        : 0;

    const growthRateWeek =
      uniqueUsersLastWeekToPrevWeek > 0
        ? ((uniqueUsersLastWeek - uniqueUsersLastWeekToPrevWeek) /
            uniqueUsersLastWeekToPrevWeek) *
          100
        : 0;

    // Get hourly breakdown for last 24 hours
    const hourlyBreakdown = await this.getHourlyUserActivity(last24Hours, now);

    // Get daily breakdown for last week
    const dailyBreakdown = await this.getDailyUserActivity(lastWeek, now);

    return {
      summary: {
        uniqueActiveUsersLast24h: uniqueUsersLast24h,
        uniqueActiveUsersLastWeek: uniqueUsersLastWeek,
        totalOrdersLast24h: totalOrdersLast24h,
        totalOrdersLastWeek: totalOrdersLastWeek,
        averageOrdersPerUserLast24h:
          uniqueUsersLast24h > 0
            ? parseFloat((totalOrdersLast24h / uniqueUsersLast24h).toFixed(2))
            : 0,
        averageOrdersPerUserLastWeek:
          uniqueUsersLastWeek > 0
            ? parseFloat((totalOrdersLastWeek / uniqueUsersLastWeek).toFixed(2))
            : 0,
        growthRateLast24h: parseFloat(growthRate24h.toFixed(2)),
        growthRateLastWeek: parseFloat(growthRateWeek.toFixed(2)),
      },
      last24Hours: {
        uniqueActiveUsers: uniqueUsersLast24h,
        totalOrders: totalOrdersLast24h,
        averageOrdersPerUser:
          uniqueUsersLast24h > 0
            ? parseFloat((totalOrdersLast24h / uniqueUsersLast24h).toFixed(2))
            : 0,
        topActiveUsers: userDetailsLast24h,
        hourlyBreakdown: hourlyBreakdown,
      },
      lastWeek: {
        uniqueActiveUsers: uniqueUsersLastWeek,
        totalOrders: totalOrdersLastWeek,
        averageOrdersPerUser:
          uniqueUsersLastWeek > 0
            ? parseFloat((totalOrdersLastWeek / uniqueUsersLastWeek).toFixed(2))
            : 0,
        topActiveUsers: userDetailsLastWeek,
        dailyBreakdown: dailyBreakdown,
      },
    };
  }

  /**
   * Get unique active users count for a specific time period
   */
  private async getUniqueActiveUsers(
    startDate: Date,
    endDate: Date,
  ): Promise<number> {
    const result = await this.ordersPrisma.orders.findMany({
      where: {
        deleted_at: null,
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        user_id: true,
      },
      distinct: ['user_id'],
    });

    return result.filter((order) => order.user_id).length;
  }

  /**
   * Get total orders count for a specific time period
   */
  private async getTotalOrders(
    startDate: Date,
    endDate: Date,
  ): Promise<number> {
    return this.ordersPrisma.orders.count({
      where: {
        deleted_at: null,
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
    });
  }

  /**
   * Get detailed user activity information
   */
  private async getUserActivityDetails(
    startDate: Date,
    endDate: Date,
    limit: number,
  ): Promise<ActiveUserDetailsDto[]> {
    // Get user activity with order counts
    const userActivity = await this.ordersPrisma.$queryRaw<
      Array<{
        user_id: string;
        total_orders: bigint;
        first_order: Date;
        last_order: Date;
        total_volume: string;
        unique_markets: bigint;
      }>
    >`
      SELECT 
        user_id,
        COUNT(*) as total_orders,
        MIN(created_at) as first_order,
        MAX(created_at) as last_order,
        COALESCE(SUM(volume), 0) as total_volume,
        COUNT(DISTINCT market) as unique_markets
      FROM orders 
      WHERE deleted_at IS NULL 
        AND user_id IS NOT NULL
        AND created_at >= ${startDate}
        AND created_at <= ${endDate}
      GROUP BY user_id 
      ORDER BY COUNT(*) DESC
      LIMIT ${limit}
    `;

    // Get user details from main database
    const userIds = userActivity.map((u) => u.user_id);
    const users = await this.prisma.users.findMany({
      where: {
        id: { in: userIds },
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        isVerified: true,
      },
    });

    // Combine the data
    return userActivity.map((activity) => {
      const user = users.find((u) => u.id === activity.user_id);
      return {
        userId: activity.user_id,
        email: user?.email || 'Unknown',
        firstName: user?.firstName || null,
        lastName: user?.lastName || null,
        totalOrders: Number(activity.total_orders),
        totalVolume: parseFloat(activity.total_volume || '0').toFixed(8),
        uniqueMarkets: Number(activity.unique_markets),
        firstOrderAt: activity.first_order,
        lastOrderAt: activity.last_order,
        accountCreatedAt: user?.createdAt || null,
        isVerified: user?.isVerified || 'NOTREADY',
      };
    });
  }

  /**
   * Get hourly breakdown of user activity for last 24 hours
   */
  private async getHourlyUserActivity(
    startDate: Date,
    endDate: Date,
  ): Promise<
    Array<{
      hour: string;
      uniqueUsers: number;
      totalOrders: number;
    }>
  > {
    const hourlyData = await this.ordersPrisma.$queryRaw<
      Array<{
        hour: string;
        unique_users: bigint;
        total_orders: bigint;
      }>
    >`
      SELECT 
        TO_CHAR(created_at, 'YYYY-MM-DD HH24:00') as hour,
        COUNT(DISTINCT user_id) as unique_users,
        COUNT(*) as total_orders
      FROM orders 
      WHERE deleted_at IS NULL 
        AND user_id IS NOT NULL
        AND created_at >= ${startDate}
        AND created_at <= ${endDate}
      GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD HH24:00')
      ORDER BY hour
    `;

    return hourlyData.map((data) => ({
      hour: data.hour,
      uniqueUsers: Number(data.unique_users),
      totalOrders: Number(data.total_orders),
    }));
  }

  /**
   * Get daily breakdown of user activity for last week
   */
  private async getDailyUserActivity(
    startDate: Date,
    endDate: Date,
  ): Promise<
    Array<{
      date: string;
      uniqueUsers: number;
      totalOrders: number;
    }>
  > {
    const dailyData = await this.ordersPrisma.$queryRaw<
      Array<{
        date: string;
        unique_users: bigint;
        total_orders: bigint;
      }>
    >`
      SELECT 
        TO_CHAR(created_at, 'YYYY-MM-DD') as date,
        COUNT(DISTINCT user_id) as unique_users,
        COUNT(*) as total_orders
      FROM orders 
      WHERE deleted_at IS NULL 
        AND user_id IS NOT NULL
        AND created_at >= ${startDate}
        AND created_at <= ${endDate}
      GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD')
      ORDER BY date
    `;

    return dailyData.map((data) => ({
      date: data.date,
      uniqueUsers: Number(data.unique_users),
      totalOrders: Number(data.total_orders),
    }));
  }

  /**
   * Get user activity analytics with custom date range
   */
  async getUserActivityWithDateRange(
    queryDto: UserActivityAnalyticsQueryDto,
  ): Promise<UserActivityDetailsDto> {
    const startDate = queryDto.startDate
      ? new Date(queryDto.startDate)
      : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const endDate = queryDto.endDate ? new Date(queryDto.endDate) : new Date();

    const [uniqueUsers, totalOrders, userDetails] = await Promise.all([
      this.getUniqueActiveUsers(startDate, endDate),
      this.getTotalOrders(startDate, endDate),
      this.getUserActivityDetails(startDate, endDate, queryDto.limit || 50),
    ]);

    return {
      uniqueActiveUsers: uniqueUsers,
      totalOrders: totalOrders,
      averageOrdersPerUser:
        uniqueUsers > 0
          ? parseFloat((totalOrders / uniqueUsers).toFixed(2))
          : 0,
      topActiveUsers: userDetails,
      dateRange: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    };
  }
}
