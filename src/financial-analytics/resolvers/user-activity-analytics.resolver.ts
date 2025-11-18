import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards, Injectable } from '@nestjs/common';
import { UserActivityAnalyticsService } from '../services/user-activity-analytics.service';
import { UserActivityAnalyticsInput } from '../inputs/financial-analytics.input';
import {
  UserActivitySummary,
  UserActivityDetails,
  ActiveUserDetails,
} from '../types/financial-analytics.type';
import { GqlAuthGuard } from '../../graphql/guards/gql-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { AnalyticsMapper } from '../utils/analytics.mapper';

/**
 * GraphQL resolver for user activity analytics based on orders data
 * Provides comprehensive analytics about unique active users
 */
@Resolver()
@UseGuards(GqlAuthGuard, PermissionsGuard)
export class UserActivityAnalyticsResolver {
  constructor(
    private readonly userActivityAnalyticsService: UserActivityAnalyticsService,
    private readonly analyticsMapper: AnalyticsMapper,
  ) {}

  /**
   * Get comprehensive user activity summary for last 24 hours and last week
   */
  @Query(() => UserActivitySummary, {
    description:
      'Get comprehensive user activity summary for last 24 hours and last week including unique users, orders, and growth metrics',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUserActivitySummary(
    @Args('input', { nullable: true }) input?: UserActivityAnalyticsInput,
  ): Promise<UserActivitySummary> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 50,
      startDate: input?.startDate,
      endDate: input?.endDate,
    };

    const result = await this.userActivityAnalyticsService.getUserActivitySummary(queryDto);
    return this.analyticsMapper.mapUserActivitySummaryDtoToType(result);
  }

  /**
   * Get user activity analytics for a custom date range
   */
  @Query(() => UserActivityDetails, {
    description:
      'Get user activity analytics for custom date range with top active users details',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUserActivityDetails(
    @Args('input', { nullable: true }) input?: UserActivityAnalyticsInput,
  ): Promise<UserActivityDetails> {
    const queryDto = {
      page: input?.page || 1,
      limit: input?.limit || 50,
      startDate: input?.startDate,
      endDate: input?.endDate,
    };

    const result = await this.userActivityAnalyticsService.getUserActivityWithDateRange(
      queryDto,
    );
    return this.analyticsMapper.mapUserActivityDetailsDtoToType(result);
  }

  /**
   * Get unique active users count for last 24 hours
   */
  @Query(() => Number, {
    description:
      'Get count of unique users who placed orders in the last 24 hours',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUniqueUsersLast24h(): Promise<number> {
    const result = await this.userActivityAnalyticsService.getUserActivitySummary({});
    return result.summary.uniqueActiveUsersLast24h;
  }

  /**
   * Get unique active users count for last week
   */
  @Query(() => Number, {
    description: 'Get count of unique users who placed orders in the last week',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getUniqueUsersLastWeek(): Promise<number> {
    const result = await this.userActivityAnalyticsService.getUserActivitySummary({});
    return result.summary.uniqueActiveUsersLastWeek;
  }

  /**
   * Get top active users for last 24 hours
   */
  @Query(() => [ActiveUserDetails], {
    description:
      'Get list of most active users in the last 24 hours with their order details',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTopActiveUsersLast24h(
    @Args('limit', { nullable: true, defaultValue: 20 }) limit?: number,
  ): Promise<ActiveUserDetails[]> {
    const result = await this.userActivityAnalyticsService.getUserActivitySummary({ limit });
    return result.last24Hours.topActiveUsers.map(user => 
      this.analyticsMapper.mapActiveUserDetailsDtoToType(user)
    );
  }

  /**
   * Get top active users for last week
   */
  @Query(() => [ActiveUserDetails], {
    description:
      'Get list of most active users in the last week with their order details',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTopActiveUsersLastWeek(
    @Args('limit', { nullable: true, defaultValue: 20 }) limit?: number,
  ): Promise<ActiveUserDetails[]> {
    const result = await this.userActivityAnalyticsService.getUserActivitySummary({ limit });
    return result.lastWeek.topActiveUsers.map(user => 
      this.analyticsMapper.mapActiveUserDetailsDtoToType(user)
    );
  }
}