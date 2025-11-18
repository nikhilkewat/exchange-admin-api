import { Controller, Get, Query, UseGuards, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { WalletAnalyticsService } from '../services/wallet-analytics.service';
import {
  WalletAnalyticsQueryDto,
  HighValueUsersQueryDto,
  WalletCreationAnalyticsDto,
  BalanceAnalyticsDto,
  ZeroBalanceUsersDto,
  CurrencyPreferencesDto,
  PaginatedHighValueUsersDto,
  WalletFundsSummaryDto,
  PaginatedLedgerBalancesDto,
} from '../dto/wallet-analytics.dto';

@ApiTags('Financial Analytics - Wallet & Balances')
@Controller('financial-analytics/wallet')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class WalletAnalyticsController {
  constructor(
    private readonly walletAnalyticsService: WalletAnalyticsService,
  ) {}

  @Get('creation-analytics')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get wallet creation analytics',
    description:
      'Retrieve comprehensive analytics about wallet creation patterns, including total wallets, users with wallets, and breakdown by cryptocurrency.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency symbol (e.g., BTC, ETH)',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for calculations',
    example: 'USD',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date for analytics (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date for analytics (YYYY-MM-DD)',
    example: '2025-12-31',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Wallet creation analytics retrieved successfully',
    type: WalletCreationAnalyticsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getWalletCreationAnalytics(
    @Query() queryDto: WalletAnalyticsQueryDto,
  ): Promise<WalletCreationAnalyticsDto> {
    return this.walletAnalyticsService.getWalletCreationAnalytics(queryDto);
  }

  @Get('total-balances')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get total user balances by cryptocurrency',
    description:
      'Retrieve comprehensive balance analytics for all cryptocurrencies, including total balances, holder counts, and average balances.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by specific cryptocurrency symbol',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for USD calculations',
    example: 'USD',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance analytics retrieved successfully',
    type: [BalanceAnalyticsDto],
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getTotalUserBalances(
    @Query() queryDto: WalletAnalyticsQueryDto,
  ): Promise<BalanceAnalyticsDto[]> {
    return this.walletAnalyticsService.getTotalUserBalances(queryDto);
  }

  @Get('zero-balance-users')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get zero balance users analytics',
    description:
      'Retrieve analytics about users with zero balances across all or specific cryptocurrencies.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency symbol',
    example: 'BTC',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Zero balance users analytics retrieved successfully',
    type: ZeroBalanceUsersDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getZeroBalanceUsers(
    @Query() queryDto: WalletAnalyticsQueryDto,
  ): Promise<ZeroBalanceUsersDto> {
    return this.walletAnalyticsService.getZeroBalanceUsers(queryDto);
  }

  @Get('high-value-users')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get high-value users (whales)',
    description:
      'Retrieve paginated list of high-value users with significant cryptocurrency holdings, including detailed portfolio breakdown.',
  })
  @ApiQuery({
    name: 'minBalance',
    required: false,
    type: Number,
    description: 'Minimum balance threshold in USD',
    example: 10000,
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for balance calculations',
    example: 'USD',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (use 0 for all records)',
    example: 50,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'High-value users retrieved successfully',
    type: PaginatedHighValueUsersDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getHighValueUsers(
    @Query() queryDto: HighValueUsersQueryDto,
  ): Promise<PaginatedHighValueUsersDto> {
    return this.walletAnalyticsService.getHighValueUsers(queryDto);
  }

  @Get('currency-preferences')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get cryptocurrency popularity and preferences',
    description:
      'Retrieve analytics about the most popular cryptocurrencies among users, including holder counts, portfolio percentages, and popularity rankings.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Currency preferences analytics retrieved successfully',
    type: [CurrencyPreferencesDto],
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getCurrencyPreferences(): Promise<CurrencyPreferencesDto[]> {
    return this.walletAnalyticsService.getCurrencyPreferences();
  }

  @Get('funds-summary')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get wallet and funds summary',
    description:
      'Retrieve comprehensive summary of wallet and funds metrics including total assets, hot wallet balance, cold storage balance, current USD value, and total platform AUM.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Wallet and funds summary retrieved successfully',
    type: WalletFundsSummaryDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getWalletFundsSummary(): Promise<WalletFundsSummaryDto> {
    return this.walletAnalyticsService.getWalletFundsSummary();
  }

  @Get('ledger-balances')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get ledger balances with user information',
    description:
      'Retrieve paginated list of ledger balance entries including user information and coin details.',
  })
  @ApiQuery({
    name: 'coinSymbol',
    required: false,
    type: String,
    description: 'Filter by cryptocurrency symbol',
    example: 'BTC',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    type: String,
    description: 'Currency for calculations',
    example: 'USD',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date for analytics (YYYY-MM-DD)',
    example: '2025-01-01',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date for analytics (YYYY-MM-DD)',
    example: '2025-12-31',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (use 0 for all records)',
    example: 50,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Ledger balances retrieved successfully',
    type: PaginatedLedgerBalancesDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getLedgerBalances(
    @Query() queryDto: WalletAnalyticsQueryDto,
  ): Promise<PaginatedLedgerBalancesDto> {
    return this.walletAnalyticsService.getLedgerBalances(queryDto);
  }
}
