import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../../graphql/guards/gql-auth.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { TradingPairsService } from '../services/trading-pairs.service';
import {
  TradingPair,
  CreateTradingPairInput,
  UpdateTradingPairInput,
  TradingPairPagination,
  TradingPairFilter,
} from '../types/financial-analytics.type';

@Resolver(() => TradingPair)
@UseGuards(GqlAuthGuard, PermissionsGuard)
export class TradingPairsResolver {
  constructor(private readonly tradingPairsService: TradingPairsService) {}

  @Query(() => TradingPairPagination, {
    description: 'Get all trading pairs with pagination and filtering',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTradingPairs(
    @Args('page', { nullable: true, defaultValue: 1 }) page: number,
    @Args('limit', { nullable: true, defaultValue: 10 }) limit: number,
    @Args('filter', { nullable: true }) filter?: TradingPairFilter,
  ): Promise<TradingPairPagination> {
    const result = await this.tradingPairsService.getAllTradingPairs(
      page,
      limit,
      filter?.search,
    );
    
    return {
      data: result.data.map(pair => ({
        id: pair.id,
        name: pair.name,
        baseCoinId: pair.baseCoinId,
        quoteCoinId: pair.quoteCoinId,
        baseCoinName: pair.baseCoinName,
        quoteCoinName: pair.quoteCoinName,
        baseCoinSymbol: pair.baseCoinSymbol,
        quoteCoinSymbol: pair.quoteCoinSymbol,
        pricePrecision: pair.pricePrecision,
        amountPrecision: pair.amountPrecision,
        minPrice: pair.minPrice,
        maxPrice: pair.maxPrice,
        minAmount: pair.minAmount,
        tradingFees: pair.tradingFees,
        state: pair.state,
        createdAt: pair.createdAt,
        updatedAt: pair.updatedAt,
        deletedAt: pair.deletedAt,
      })),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }

  @Query(() => TradingPair, {
    description: 'Get a trading pair by ID',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTradingPair(@Args('id', { type: () => ID }) id: string): Promise<TradingPair> {
    const pair = await this.tradingPairsService.getTradingPairById(id);
    
    return {
      id: pair.id,
      name: pair.name,
      baseCoinId: pair.baseCoinId,
      quoteCoinId: pair.quoteCoinId,
      baseCoinName: pair.baseCoinName,
      quoteCoinName: pair.quoteCoinName,
      baseCoinSymbol: pair.baseCoinSymbol,
      quoteCoinSymbol: pair.quoteCoinSymbol,
      pricePrecision: pair.pricePrecision,
      amountPrecision: pair.amountPrecision,
      minPrice: pair.minPrice,
      maxPrice: pair.maxPrice,
      minAmount: pair.minAmount,
      tradingFees: pair.tradingFees,
      state: pair.state,
      createdAt: pair.createdAt,
      updatedAt: pair.updatedAt,
      deletedAt: pair.deletedAt,
    };
  }

  @Mutation(() => TradingPair, {
    description: 'Create a new trading pair',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  async createTradingPair(
    @Args('input') input: CreateTradingPairInput,
  ): Promise<TradingPair> {
    const createdPair = await this.tradingPairsService.createTradingPair({
      name: input.name,
      baseCoinId: input.baseCoinId,
      quoteCoinId: input.quoteCoinId,
      pricePrecision: input.pricePrecision,
      amountPrecision: input.amountPrecision,
      minPrice: input.minPrice,
      maxPrice: input.maxPrice,
      minAmount: input.minAmount,
      tradingFees: input.tradingFees,
      state: input.state,
    });
    
    return {
      id: createdPair.id,
      name: createdPair.name,
      baseCoinId: createdPair.baseCoinId,
      quoteCoinId: createdPair.quoteCoinId,
      baseCoinName: createdPair.baseCoinName,
      quoteCoinName: createdPair.quoteCoinName,
      baseCoinSymbol: createdPair.baseCoinSymbol,
      quoteCoinSymbol: createdPair.quoteCoinSymbol,
      pricePrecision: createdPair.pricePrecision,
      amountPrecision: createdPair.amountPrecision,
      minPrice: createdPair.minPrice,
      maxPrice: createdPair.maxPrice,
      minAmount: createdPair.minAmount,
      tradingFees: createdPair.tradingFees,
      state: createdPair.state,
      createdAt: createdPair.createdAt,
      updatedAt: createdPair.updatedAt,
      deletedAt: createdPair.deletedAt,
    };
  }

  @Mutation(() => TradingPair, {
    description: 'Update an existing trading pair',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  async updateTradingPair(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateTradingPairInput,
  ): Promise<TradingPair> {
    const updatedPair = await this.tradingPairsService.updateTradingPair(id, {
      name: input.name,
      baseCoinId: input.baseCoinId,
      quoteCoinId: input.quoteCoinId,
      pricePrecision: input.pricePrecision,
      amountPrecision: input.amountPrecision,
      minPrice: input.minPrice,
      maxPrice: input.maxPrice,
      minAmount: input.minAmount,
      tradingFees: input.tradingFees,
      state: input.state,
    });
    
    return {
      id: updatedPair.id,
      name: updatedPair.name,
      baseCoinId: updatedPair.baseCoinId,
      quoteCoinId: updatedPair.quoteCoinId,
      baseCoinName: updatedPair.baseCoinName,
      quoteCoinName: updatedPair.quoteCoinName,
      baseCoinSymbol: updatedPair.baseCoinSymbol,
      quoteCoinSymbol: updatedPair.quoteCoinSymbol,
      pricePrecision: updatedPair.pricePrecision,
      amountPrecision: updatedPair.amountPrecision,
      minPrice: updatedPair.minPrice,
      maxPrice: updatedPair.maxPrice,
      minAmount: updatedPair.minAmount,
      tradingFees: updatedPair.tradingFees,
      state: updatedPair.state,
      createdAt: updatedPair.createdAt,
      updatedAt: updatedPair.updatedAt,
      deletedAt: updatedPair.deletedAt,
    };
  }

  @Mutation(() => Boolean, {
    description: 'Delete a trading pair',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  async deleteTradingPair(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    await this.tradingPairsService.deleteTradingPair(id);
    return true;
  }

  @Mutation(() => TradingPair, {
    description: 'Enable maintenance mode for a trading pair (temporarily disable trading)',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  async enableMaintenanceMode(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<TradingPair> {
    const updatedPair = await this.tradingPairsService.enableMaintenanceMode(id);
    
    return {
      id: updatedPair.id,
      name: updatedPair.name,
      baseCoinId: updatedPair.baseCoinId,
      quoteCoinId: updatedPair.quoteCoinId,
      baseCoinName: updatedPair.baseCoinName,
      quoteCoinName: updatedPair.quoteCoinName,
      baseCoinSymbol: updatedPair.baseCoinSymbol,
      quoteCoinSymbol: updatedPair.quoteCoinSymbol,
      pricePrecision: updatedPair.pricePrecision,
      amountPrecision: updatedPair.amountPrecision,
      minPrice: updatedPair.minPrice,
      maxPrice: updatedPair.maxPrice,
      minAmount: updatedPair.minAmount,
      tradingFees: updatedPair.tradingFees,
      state: updatedPair.state,
      createdAt: updatedPair.createdAt,
      updatedAt: updatedPair.updatedAt,
      deletedAt: updatedPair.deletedAt,
    };
  }

  @Mutation(() => TradingPair, {
    description: 'Disable maintenance mode for a trading pair (re-enable trading)',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canupdate' }])
  async disableMaintenanceMode(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<TradingPair> {
    const updatedPair = await this.tradingPairsService.disableMaintenanceMode(id);
    
    return {
      id: updatedPair.id,
      name: updatedPair.name,
      baseCoinId: updatedPair.baseCoinId,
      quoteCoinId: updatedPair.quoteCoinId,
      baseCoinName: updatedPair.baseCoinName,
      quoteCoinName: updatedPair.quoteCoinName,
      baseCoinSymbol: updatedPair.baseCoinSymbol,
      quoteCoinSymbol: updatedPair.quoteCoinSymbol,
      pricePrecision: updatedPair.pricePrecision,
      amountPrecision: updatedPair.amountPrecision,
      minPrice: updatedPair.minPrice,
      maxPrice: updatedPair.maxPrice,
      minAmount: updatedPair.minAmount,
      tradingFees: updatedPair.tradingFees,
      state: updatedPair.state,
      createdAt: updatedPair.createdAt,
      updatedAt: updatedPair.updatedAt,
      deletedAt: updatedPair.deletedAt,
    };
  }

  @Query(() => Boolean, {
    description: 'Check if a trading pair is in maintenance mode',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async isMaintenanceMode(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.tradingPairsService.isMaintenanceMode(id);
  }

  @Query(() => TradingPair, {
    description: 'Get 24-hour volume and fees for a specific trading pair',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getTradingPairVolume24h(@Args('id', { type: () => ID }) id: string): Promise<any> {
    return this.tradingPairsService.getTradingPairVolume24h(id);
  }

  @Query(() => [TradingPair], {
    description: 'Get 24-hour volume and fees for all trading pairs',
  })
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  async getAllTradingPairsVolume24h(): Promise<any[]> {
    return this.tradingPairsService.getAllTradingPairsVolume24h();
  }
}