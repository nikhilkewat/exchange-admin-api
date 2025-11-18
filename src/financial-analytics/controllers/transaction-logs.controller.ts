import { Controller, Get, Query, UseGuards, HttpStatus, Res } from '@nestjs/common';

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
import { TransactionLogsService } from '../services/transaction-logs.service';
import {
    TransactionLogsQueryDto,
    PaginatedDepositLogsDto,
    PaginatedWithdrawalLogsDto,
    CsvExportDto,
} from '../dto/transaction-logs.dto';

@ApiTags('Financial Analytics - Transaction Logs')
@Controller('financial-analytics/transaction-logs')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class TransactionLogsController {
    constructor(
        private readonly transactionLogsService: TransactionLogsService,
    ) { }

    @Get('deposits')
    @Permissions([{ page: 'financial-analytics', action: 'canview' }])
    @ApiOperation({
        summary: 'Get deposit logs',
        description:
            'Retrieve paginated deposit logs with advanced filtering capabilities. FR-4.2.1: System maintains distinct table for deposits. FR-4.2.2: Table has columns for Timestamp, User ID, Asset, Amount, From/To Address, Transaction Hash, and Status. FR-4.2.3: User ID is link to User Detail Page. FR-4.2.4: Status is color-coded tag. FR-4.2.5: Advanced filtering by date range, user ID, asset, status, and amount range.',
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
        example: 20,
    })
    @ApiQuery({
        name: 'startDate',
        required: false,
        type: String,
        description: 'Start date (YYYY-MM-DD)',
        example: '2025-01-01',
    })
    @ApiQuery({
        name: 'endDate',
        required: false,
        type: String,
        description: 'End date (YYYY-MM-DD)',
        example: '2025-12-31',
    })
    @ApiQuery({
        name: 'userId',
        required: false,
        type: String,
        description: 'Filter by user ID',
        example: 'uuid-v4-string',
    })
    @ApiQuery({
        name: 'asset',
        required: false,
        type: String,
        description: 'Filter by cryptocurrency symbol',
        example: 'BTC',
    })
    @ApiQuery({
        name: 'status',
        required: false,
        type: String,
        description: 'Filter by transaction status',
        example: 'CONFIRMED',
    })
    @ApiQuery({
        name: 'minAmount',
        required: false,
        type: Number,
        description: 'Minimum amount filter',
        example: 10000,
    })
    @ApiQuery({
        name: 'maxAmount',
        required: false,
        type: Number,
        description: 'Maximum amount filter',
        example: 100000,
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Deposit logs retrieved successfully',
        type: PaginatedDepositLogsDto,
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized - invalid or missing JWT token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden - insufficient permissions for financial analytics',
    })
    async getDepositLogs(
        @Query() queryDto: TransactionLogsQueryDto,
    ): Promise<PaginatedDepositLogsDto> {
        return this.transactionLogsService.getDepositLogs(queryDto);
    }

    @Get('withdrawals')
    @Permissions([{ page: 'financial-analytics', action: 'canview' }])
    @ApiOperation({
        summary: 'Get withdrawal logs',
        description:
            'Retrieve paginated withdrawal logs with advanced filtering capabilities. FR-4.2.1: System maintains distinct table for withdrawals. FR-4.2.2: Table has columns for Timestamp, User ID, Asset, Amount, From/To Address, Transaction Hash, and Status. FR-4.2.3: User ID is link to User Detail Page. FR-4.2.4: Status is color-coded tag. FR-4.2.5: Advanced filtering by date range, user ID, asset, status, and amount range.',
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
        example: 20,
    })
    @ApiQuery({
        name: 'startDate',
        required: false,
        type: String,
        description: 'Start date (YYYY-MM-DD)',
        example: '2025-01-01',
    })
    @ApiQuery({
        name: 'endDate',
        required: false,
        type: String,
        description: 'End date (YYYY-MM-DD)',
        example: '2025-12-31',
    })
    @ApiQuery({
        name: 'userId',
        required: false,
        type: String,
        description: 'Filter by user ID',
        example: 'uuid-v4-string',
    })
    @ApiQuery({
        name: 'asset',
        required: false,
        type: String,
        description: 'Filter by cryptocurrency symbol',
        example: 'BTC',
    })
    @ApiQuery({
        name: 'status',
        required: false,
        type: String,
        description: 'Filter by transaction status',
        example: 'CONFIRMED',
    })
    @ApiQuery({
        name: 'minAmount',
        required: false,
        type: Number,
        description: 'Minimum amount filter',
        example: 10000,
    })
    @ApiQuery({
        name: 'maxAmount',
        required: false,
        type: Number,
        description: 'Maximum amount filter',
        example: 100000,
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Withdrawal logs retrieved successfully',
        type: PaginatedWithdrawalLogsDto,
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized - invalid or missing JWT token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden - insufficient permissions for financial analytics',
    })
    async getWithdrawalLogs(
        @Query() queryDto: TransactionLogsQueryDto,
    ): Promise<PaginatedWithdrawalLogsDto> {
        return this.transactionLogsService.getWithdrawalLogs(queryDto);
    }

    @Get('deposits/export')
    @Permissions([{ page: 'financial-analytics', action: 'canview' }])
    @ApiOperation({
        summary: 'Export deposit logs to CSV',
        description:
            'Export deposit logs to CSV format. FR-4.2.6: Logs must be exportable to CSV format.',
    })
    @ApiQuery({
        name: 'startDate',
        required: false,
        type: String,
        description: 'Start date (YYYY-MM-DD)',
        example: '2025-01-01',
    })
    @ApiQuery({
        name: 'endDate',
        required: false,
        type: String,
        description: 'End date (YYYY-MM-DD)',
        example: '2025-12-31',
    })
    @ApiQuery({
        name: 'userId',
        required: false,
        type: String,
        description: 'Filter by user ID',
        example: 'uuid-v4-string',
    })
    @ApiQuery({
        name: 'asset',
        required: false,
        type: String,
        description: 'Filter by cryptocurrency symbol',
        example: 'BTC',
    })
    @ApiQuery({
        name: 'status',
        required: false,
        type: String,
        description: 'Filter by transaction status',
        example: 'CONFIRMED',
    })
    @ApiQuery({
        name: 'minAmount',
        required: false,
        type: Number,
        description: 'Minimum amount filter',
        example: 10000,
    })
    @ApiQuery({
        name: 'maxAmount',
        required: false,
        type: Number,
        description: 'Maximum amount filter',
        example: 100000,
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Deposit logs exported to CSV successfully',
        type: CsvExportDto,
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized - invalid or missing JWT token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden - insufficient permissions for financial analytics',
    })
    async exportDepositLogsToCsv(
        @Query() queryDto: TransactionLogsQueryDto,
        @Res() res,
    ): Promise<void> {
        const csvExport = await this.transactionLogsService.exportDepositLogsToCsv(queryDto);
        res.set({
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${csvExport.filename}"`,
        }).send(Buffer.from(csvExport.content, 'base64'));
    }

    @Get('withdrawals/export')
    @Permissions([{ page: 'financial-analytics', action: 'canview' }])
    @ApiOperation({
        summary: 'Export withdrawal logs to CSV',
        description:
            'Export withdrawal logs to CSV format. FR-4.2.6: Logs must be exportable to CSV format.',
    })
    @ApiQuery({
        name: 'startDate',
        required: false,
        type: String,
        description: 'Start date (YYYY-MM-DD)',
        example: '2025-01-01',
    })
    @ApiQuery({
        name: 'endDate',
        required: false,
        type: String,
        description: 'End date (YYYY-MM-DD)',
        example: '2025-12-31',
    })
    @ApiQuery({
        name: 'userId',
        required: false,
        type: String,
        description: 'Filter by user ID',
        example: 'uuid-v4-string',
    })
    @ApiQuery({
        name: 'asset',
        required: false,
        type: String,
        description: 'Filter by cryptocurrency symbol',
        example: 'BTC',
    })
    @ApiQuery({
        name: 'status',
        required: false,
        type: String,
        description: 'Filter by transaction status',
        example: 'CONFIRMED',
    })
    @ApiQuery({
        name: 'minAmount',
        required: false,
        type: Number,
        description: 'Minimum amount filter',
        example: 10000,
    })
    @ApiQuery({
        name: 'maxAmount',
        required: false,
        type: Number,
        description: 'Maximum amount filter',
        example: 100000,
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Withdrawal logs exported to CSV successfully',
        type: CsvExportDto,
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized - invalid or missing JWT token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden - insufficient permissions for financial analytics',
    })
    async exportWithdrawalLogsToCsv(
        @Query() queryDto: TransactionLogsQueryDto,
        @Res() res,
    ): Promise<void> {
        const csvExport = await this.transactionLogsService.exportWithdrawalLogsToCsv(queryDto);
        res.set({
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${csvExport.filename}"`,
        }).send(Buffer.from(csvExport.content, 'base64'));
    }
}