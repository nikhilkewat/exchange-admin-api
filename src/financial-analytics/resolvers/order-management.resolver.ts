import { UseGuards, Injectable } from '@nestjs/common';
import { Resolver, Query, Args } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../graphql/guards/gql-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { OrderManagementService } from '../services/order-management.service';
import {
  OrderManagementAnalytics,
  UserOrderDetailsDto,
} from '../types/financial-analytics.type';
import {
  OrderManagementAnalyticsInput,
  UserOrderDetailsInput,
} from '../inputs/financial-analytics.input';
import { AnalyticsMapper } from '../utils/analytics.mapper';

@Resolver()
@UseGuards(GqlAuthGuard, RolesGuard, PermissionsGuard)
export class OrderManagementResolver {
  constructor(
    private readonly orderManagementService: OrderManagementService,
    private readonly analyticsMapper: AnalyticsMapper,
  ) {}

  @Query(() => OrderManagementAnalytics, {
    description:
      'Get comprehensive order management analytics including volume, frequency, order types, fill rates, and user segment analysis',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getOrderManagementAnalytics(
    @Args('input', { nullable: true }) input?: OrderManagementAnalyticsInput,
  ): Promise<OrderManagementAnalytics> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      tradingPair: input?.tradingPair,
      currency: input?.currency || 'USD',
      startDate: input?.startDate,
      endDate: input?.endDate,
      status: input?.status,
      orderType: input?.orderType,
      userSegment: input?.userSegment,
    };
    return this.orderManagementService.getOrderManagementAnalytics(queryDto);
  }

  @Query(() => [UserOrderDetailsDto], {
    description:
      'Get user order details including user information, order details, trading pair, amount, and time placed',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUserOrderDetails(
    @Args('input', { nullable: true }) input?: UserOrderDetailsInput,
  ): Promise<UserOrderDetailsDto[]> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 20,
      startDate: input?.startDate,
      endDate: input?.endDate,
      status: input?.status,
      orderType: input?.orderType,
      tradingPair: input?.tradingPair,
      userEmail: input?.userEmail,
      userId: input?.userId,
    };
    const result =
      await this.orderManagementService.getUserOrderDetails(queryDto);
    // Map the DTOs to GraphQL types
    return result.data.map(item => ({
      userId: item.userId,
      email: item.email,
      firstName: item.firstName,
      lastName: item.lastName,
      orderId: item.orderId,
      pair: item.pair,
      amount: item.amount,
      orderType: item.orderType,
      status: item.status,
      price: item.price,
      timePlaced: item.timePlaced,
      timeUpdated: item.timeUpdated,
    }));
  }
}