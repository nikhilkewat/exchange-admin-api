import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersPrismaService } from '../prisma/orders-prisma.service';
import { WalletAnalyticsService } from './services/wallet-analytics.service';
import { TransactionAnalyticsService } from './services/transaction-analytics.service';
import { UserActivityAnalyticsService } from './services/user-activity-analytics.service';
import { OrderManagementService } from './services/order-management.service';
import { WalletAnalyticsController } from './controllers/wallet-analytics.controller';
import { TransactionAnalyticsController } from './controllers/transaction-analytics.controller';
import { UserActivityAnalyticsController } from './controllers/user-activity-analytics.controller';
import { OrderManagementController } from './controllers/order-management.controller';
import { FinancialAnalyticsResolver } from './resolvers/financial-analytics.resolver';
import { OrderManagementResolver } from './resolvers/order-management.resolver';
import { UserActivityAnalyticsResolver } from './resolvers/user-activity-analytics.resolver';
// Import Trading Pairs components
import { TradingPairsService } from './services/trading-pairs.service';
import { TradingPairsMaintenanceService } from './services/trading-pairs-maintenance.service';
import { TradingPairsController } from './controllers/trading-pairs.controller';
import { TradingPairsResolver } from './resolvers/trading-pairs.resolver';
import { AnalyticsMapper } from './utils/analytics.mapper';
// Import Revenue Analytics components
import { RevenueAnalyticsService } from './services/revenue-analytics.service';
import { RevenueAnalyticsController } from './controllers/revenue-analytics.controller';
// Import Dashboard components
import { DashboardService } from './services/dashboard.service';
import { DashboardController } from './controllers/dashboard.controller';
// Import Transaction Logs components
import { TransactionLogsService } from './services/transaction-logs.service';
import { TransactionLogsController } from './controllers/transaction-logs.controller';
// Import Extended Transaction Logs components
import { TransactionLogsNewService } from './services/transaction-logs-new.service';
import { TransactionLogsExtController } from './controllers/transaction-logs-ext.controller';
// Import Withdrawal Approval components
import { WithdrawalApprovalService } from './services/withdrawal-approval.service';
import { WithdrawalApprovalController } from './controllers/withdrawal-approval.controller';
// Import Solvency components
import { SolvencyService } from './services/solvency.service';
import { SolvencyController } from './controllers/solvency.controller';
// Import AuthModule for RolesGuard and RoleValidationService
import { AuthModule } from '../auth/auth.module';
import { HttpModule } from '@nestjs/axios';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [AuthModule, HttpModule, SharedModule],
  controllers: [
    WalletAnalyticsController,
    TransactionAnalyticsController,
    UserActivityAnalyticsController,
    OrderManagementController,
    TradingPairsController, // Add Trading Pairs controller
    RevenueAnalyticsController, // Add Revenue Analytics controller
    DashboardController, // Add Dashboard controller
    TransactionLogsController, // Add Transaction Logs controller
    TransactionLogsExtController, // Add Extended Transaction Logs controller
    WithdrawalApprovalController, // Add Withdrawal Approval controller
    SolvencyController, // Add Solvency controller
  ],
  providers: [
    // Remove PrismaService and OrdersPrismaService from providers since they're global singletons
    WalletAnalyticsService,
    TransactionAnalyticsService,
    UserActivityAnalyticsService,
    OrderManagementService,
    FinancialAnalyticsResolver,
    OrderManagementResolver,
    UserActivityAnalyticsResolver,
    TradingPairsService, // Add Trading Pairs service
    TradingPairsMaintenanceService, // Add Trading Pairs Maintenance service
    TradingPairsResolver, // Add Trading Pairs resolver
    AnalyticsMapper, // Add Analytics Mapper
    RevenueAnalyticsService, // Add Revenue Analytics service
    DashboardService, // Add Dashboard service
    TransactionLogsService, // Add Transaction Logs service
    TransactionLogsNewService, // Add Extended Transaction Logs service
    WithdrawalApprovalService, // Add Withdrawal Approval service
    SolvencyService, // Add Solvency service
  ],
  exports: [
    WalletAnalyticsService,
    TransactionAnalyticsService,
    UserActivityAnalyticsService,
    OrderManagementService,
    TradingPairsService, // Export Trading Pairs service
    TradingPairsMaintenanceService, // Export Trading Pairs Maintenance service
    RevenueAnalyticsService, // Export Revenue Analytics service
    DashboardService, // Export Dashboard service
    TransactionLogsService, // Export Transaction Logs service
    TransactionLogsNewService, // Export Extended Transaction Logs service
    WithdrawalApprovalService, // Export Withdrawal Approval service
    SolvencyService, // Export Solvency service
  ],
})
export class FinancialAnalyticsModule {}