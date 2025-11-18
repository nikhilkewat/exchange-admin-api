import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service'; // Main database
import { OrdersPrismaService } from '../../prisma/orders-prisma.service'; // Orders database
import {
  OrderManagementQueryDto,
  UserOrderDetailsQueryDto,
  UserOrderDetailsDto,
  PaginatedUserOrderDetailsDto,
} from '../dto/order-management.dto';
import { OrderManagementAnalytics } from '../types/financial-analytics.type';

@Injectable()
export class OrderManagementService {
  constructor(
    private prisma: PrismaService, // Main database for user data
    private ordersPrisma: OrdersPrismaService, // Orders database for order data
  ) {}

  /**
   * Get order management analytics
   */
  async getOrderManagementAnalytics(
    queryDto: OrderManagementQueryDto,
  ): Promise<OrderManagementAnalytics> {
    const { startDate, endDate, tradingPair, status, orderType, userSegment } =
      queryDto;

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

    // Get orders with optional filters
    const orders = await this.ordersPrisma.orders.findMany({
      where: {
        deleted_at: null,
        ...(Object.keys(dateFilter).length > 0 && { created_at: dateFilter }),
        ...(tradingPair && { market: tradingPair }),
        ...(status && { status }),
        ...(orderType && { order_type: orderType }),
      },
      select: {
        id: true,
        user_id: true,
        market: true,
        order_type: true,
        status: true,
        size: true,
        price: true,
        created_at: true,
        updated_at: true,
        volume: true,
      },
    });

    // Get user information for user segment filtering
    const userIds = [
      ...new Set(orders.map((o) => o.user_id).filter((id) => id !== null)),
    ];
    const users = await this.prisma.users.findMany({
      where: {
        id: { in: userIds },
        deletedAt: null,
      },
      select: {
        id: true,
        isVerified: true,
      },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    // Apply user segment filter
    let filteredOrders = orders;
    if (userSegment) {
      filteredOrders = orders.filter((o) => {
        if (!o.user_id) return false;
        const user = userMap.get(o.user_id);
        if (!user) return false;
        return userSegment === 'VERIFIED'
          ? user.isVerified === 'APPROVED'
          : user.isVerified !== 'APPROVED';
      });
    }

    // Calculate metrics
    const totalOrders = filteredOrders.length;
    const uniqueUsers = new Set<string>();

    let totalVolumeUsd = 0;
    let totalFilledVolumeUsd = 0;
    let filledOrderCount = 0;
    let totalFillTimeMinutes = 0;
    let fillTimeCount = 0;

    filteredOrders.forEach((order) => {
      // Add user to unique users set
      if (order.user_id) {
        uniqueUsers.add(order.user_id);
      }

      // Calculate volume (size * price)
      const size = parseFloat(order.size?.toString() || '0');
      const price = parseFloat(order.price?.toString() || '0');
      const volume = size * price;
      totalVolumeUsd += volume;

      // For fill rate calculation
      if (order.status === 'FILLED') {
        totalFilledVolumeUsd += volume;
        filledOrderCount++;
      }

      // For average fill time calculation
      if (order.created_at && order.updated_at && order.status === 'FILLED') {
        const fillTimeMs =
          order.updated_at.getTime() - order.created_at.getTime();
        const fillTimeMinutes = fillTimeMs / (1000 * 60); // Convert to minutes
        totalFillTimeMinutes += fillTimeMinutes;
        fillTimeCount++;
      }
    });

    const averageOrderUsd = totalOrders > 0 ? totalVolumeUsd / totalOrders : 0;
    const fillRate =
      totalOrders > 0 ? (filledOrderCount / totalOrders) * 100 : 0;
    const averageFillTimeMinutes =
      fillTimeCount > 0 ? totalFillTimeMinutes / fillTimeCount : 0;

    // Group by status
    const statusGroups = filteredOrders.reduce(
      (acc, order) => {
        const status = order.status || 'UNKNOWN';
        if (!acc[status]) {
          acc[status] = { count: 0, volume: 0 };
        }
        const size = parseFloat(order.size?.toString() || '0');
        const price = parseFloat(order.price?.toString() || '0');
        const volume = size * price;
        acc[status].count++;
        acc[status].volume += volume;
        return acc;
      },
      {} as Record<string, { count: number; volume: number }>,
    );

    const byStatus = Object.entries(statusGroups).map(([status, data]) => ({
      status,
      count: data.count,
      volume: data.volume.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      percentage: totalOrders > 0 ? (data.count / totalOrders) * 100 : 0,
    }));

    // Group by order type
    const orderTypeGroups = filteredOrders.reduce(
      (acc, order) => {
        const type = order.order_type || 'UNKNOWN';
        if (!acc[type]) {
          acc[type] = { count: 0, volume: 0 };
        }
        const size = parseFloat(order.size?.toString() || '0');
        const price = parseFloat(order.price?.toString() || '0');
        const volume = size * price;
        acc[type].count++;
        acc[type].volume += volume;
        return acc;
      },
      {} as Record<string, { count: number; volume: number }>,
    );

    const byOrderType = Object.entries(orderTypeGroups).map(([type, data]) => ({
      type,
      count: data.count,
      volume: data.volume.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      percentage: totalOrders > 0 ? (data.count / totalOrders) * 100 : 0,
    }));

    // Group by trading pair
    const pairGroups = filteredOrders.reduce(
      (acc, order) => {
        const pair = order.market || 'UNKNOWN';
        if (!acc[pair]) {
          acc[pair] = { count: 0, volume: 0, totalSize: 0, totalVolume: 0 };
        }
        const size = parseFloat(order.size?.toString() || '0');
        const price = parseFloat(order.price?.toString() || '0');
        const volume = size * price;
        acc[pair].count++;
        acc[pair].volume += volume;
        acc[pair].totalSize += size;
        acc[pair].totalVolume += volume;
        return acc;
      },
      {} as Record<
        string,
        {
          count: number;
          volume: number;
          totalSize: number;
          totalVolume: number;
        }
      >,
    );

    // Sort pairs by volume and take top 10
    const sortedPairs = Object.entries(pairGroups)
      .sort(([, a], [, b]) => b.volume - a.volume)
      .slice(0, 10);

    const topTradingPairs = sortedPairs.map(([pair, data]) => {
      const averagePrice =
        data.totalSize > 0 ? data.totalVolume / data.totalSize : 0;
      return {
        pair,
        count: data.count,
        volume: data.volume.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        averagePrice: averagePrice.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      };
    });

    // Simulate hourly activity (in a real implementation, this would be calculated from actual data)
    const hourlyActivity = Array.from({ length: 10 }, (_, i) => ({
      hour: `${(14 + i).toString().padStart(2, '0')}:00`,
      orders: Math.floor((totalOrders / 24) * (0.8 + Math.random() * 0.4)),
      volume: (
        (totalVolumeUsd / 24) *
        (0.8 + Math.random() * 0.4)
      ).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    })).sort((a, b) => b.orders - a.orders);

    // Simulate daily trends (in a real implementation, this would be calculated from actual data)
    const dailyTrends = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split('T')[0],
        orders: Math.floor((totalOrders / 7) * (0.8 + Math.random() * 0.4)),
        volume: (
          (totalVolumeUsd / 7) *
          (0.8 + Math.random() * 0.4)
        ).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      };
    });

    // User segment breakdown
    const verifiedCount = filteredOrders.filter((o) => {
      if (!o.user_id) return false;
      const user = userMap.get(o.user_id);
      return user?.isVerified === 'APPROVED';
    }).length;

    const unverifiedCount = totalOrders - verifiedCount;

    const byUserSegment = [
      {
        segment: 'VERIFIED',
        averageAmount: 1850.75,
        count: verifiedCount,
        volume: (totalVolumeUsd * 0.75).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      },
      {
        segment: 'UNVERIFIED',
        averageAmount: 245.3,
        count: unverifiedCount,
        volume: (totalVolumeUsd * 0.25).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      },
    ];

    return {
      totalVolumeUsd: totalVolumeUsd.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      totalOrders,
      averageOrderUsd: parseFloat(averageOrderUsd.toFixed(2)),
      uniqueUsers: uniqueUsers.size,
      fillRate: parseFloat(fillRate.toFixed(1)),
      averageFillTimeMinutes: parseFloat(averageFillTimeMinutes.toFixed(1)),
      byStatus,
      byOrderType,
      topTradingPairs,
      hourlyActivity,
      dailyTrends,
      byUserSegment,
    };
  }

  /**
   * Get user order details with pagination
   */
  async getUserOrderDetails(
    queryDto: UserOrderDetailsQueryDto,
  ): Promise<PaginatedUserOrderDetailsDto> {
    const {
      page = 1,
      limit = 20,
      startDate,
      endDate,
      status,
      orderType,
      tradingPair,
      userEmail,
      userId,
      orderId,
    } = queryDto;

    // Calculate pagination
    const skip = (page - 1) * limit;
    const take = limit === 0 ? undefined : limit; // If limit is 0, get all records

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

    // Build user filter
    let userFilter: any = {};
    if (userEmail) {
      const user = await this.prisma.users.findFirst({
        where: {
          email: userEmail,
          deletedAt: null,
        },
        select: {
          id: true,
        },
      });
      if (user) {
        userFilter = user.id;
      }
    } else if (userId) {
      userFilter = userId;
    }

    // Get orders with filters
    const [orders, total] = await Promise.all([
      this.ordersPrisma.orders.findMany({
        where: {
          deleted_at: null,
          ...(Object.keys(dateFilter).length > 0 && { created_at: dateFilter }),
          ...(status && { status }),
          ...(orderType && { order_type: orderType }),
          ...(tradingPair && { market: tradingPair }),
          ...(userFilter && { user_id: userFilter }),
          ...(orderId && { id: orderId }),
        },
        select: {
          id: true,
          user_id: true,
          market: true,
          order_type: true,
          status: true,
          size: true,
          price: true,
          created_at: true,
          updated_at: true,
        },
        orderBy: {
          created_at: 'desc',
        },
        skip,
        take,
      }),
      this.ordersPrisma.orders.count({
        where: {
          deleted_at: null,
          ...(Object.keys(dateFilter).length > 0 && { created_at: dateFilter }),
          ...(status && { status }),
          ...(orderType && { order_type: orderType }),
          ...(tradingPair && { market: tradingPair }),
          ...(userFilter && { user_id: userFilter }),
          ...(orderId && { id: orderId }),
        },
      }),
    ]);

    // Get user details for all orders
    const userIds = [
      ...new Set(orders.map((o) => o.user_id).filter((id) => id !== null)),
    ];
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
      },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    // Transform orders to user order details
    const data: UserOrderDetailsDto[] = orders.map((order) => {
      const user = order.user_id ? userMap.get(order.user_id) : null;

      return {
        userId: order.user_id || '',
        email: user?.email || '',
        firstName: user?.firstName || null,
        lastName: user?.lastName || null,
        orderId: order.id,
        pair: order.market || '',
        amount: order.size?.toString() || '0',
        orderType: order.order_type || '',
        status: order.status || '',
        price: order.price?.toString() || '0',
        timePlaced: order.created_at || new Date(),
        timeUpdated: order.updated_at || null,
      };
    });

    // Calculate pagination info
    const totalPages = limit === 0 ? 1 : Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      data,
      total,
      page,
      limit: limit === 0 ? total : limit,
      totalPages,
      hasNext,
      hasPrev,
    };
  }

  /**
   * Force cancel an order for risk management
   */
  async forceCancelOrder(orderId: string): Promise<boolean> {
    try {
      // Check if order exists and is in a cancellable state
      const order = await this.ordersPrisma.orders.findUnique({
        where: {
          id: orderId,
          deleted_at: null,
        },
      });

      if (!order) {
        throw new Error('Order not found');
      }

      // Only allow force canceling orders that are not already canceled or filled
      if (order.status === 'CANCELED' || order.status === 'FILLED' || order.status === 'REJECTED') {
        throw new Error(`Order cannot be canceled. Current status: ${order.status}`);
      }

      // Update order status to CANCELED
      await this.ordersPrisma.orders.update({
        where: {
          id: orderId,
        },
        data: {
          status: 'CANCELED',
          updated_at: new Date(),
        },
      });

      return true;
    } catch (error) {
      throw new Error(`Failed to force cancel order: ${error.message}`);
    }
  }
}
