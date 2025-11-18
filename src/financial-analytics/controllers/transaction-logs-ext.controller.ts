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
import { TransactionLogsNewService } from '../services/transaction-logs-new.service';
import {
    TransactionLogsExtQueryDto,
    PaginatedTransactionLogsExtDto,
} from '../dto/transaction-logs-ext.dto';

@ApiTags('Financial Analytics - Transaction Logs')
@Controller('financial-analytics/transaction-logs-ext')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class TransactionLogsExtController {
    constructor(
        private readonly transactionLogsNewService: TransactionLogsNewService,
    ) { }

    @Get()
    @Permissions([{ page: 'financial-analytics', action: 'canview' }])
    @ApiOperation({
        summary: 'Get transaction logs',
        description:
            'Retrieve paginated transaction logs with advanced filtering capabilities from the transaction_logs table.',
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
        name: 'currency',
        required: false,
        type: String,
        description: 'Filter by currency symbol',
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
        name: 'transactionType',
        required: false,
        type: String,
        description: 'Filter by transaction type',
        example: 'DEPOSIT',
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
    @ApiQuery({
        name: 'referenceId',
        required: false,
        type: String,
        description: 'Filter by reference ID',
        example: 'ref-12345',
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Transaction logs retrieved successfully',
        type: PaginatedTransactionLogsExtDto,
    })
    @ApiResponse({
        status: HttpStatus.UNAUTHORIZED,
        description: 'Unauthorized - invalid or missing JWT token',
    })
    @ApiResponse({
        status: HttpStatus.FORBIDDEN,
        description: 'Forbidden - insufficient permissions for financial analytics',
    })
    async getTransactionLogs(
        @Query() queryDto: TransactionLogsExtQueryDto,
    ): Promise<PaginatedTransactionLogsExtDto> {
        return this.transactionLogsNewService.getTransactionLogs(queryDto);
    }
}