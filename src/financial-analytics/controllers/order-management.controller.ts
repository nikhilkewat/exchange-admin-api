import { Controller, Get, Query, UseGuards, HttpStatus, Param, Put, HttpCode } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { OrderManagementService } from '../services/order-management.service';
import {
  OrderManagementQueryDto,
  UserOrderDetailsQueryDto,
  PaginatedUserOrderDetailsDto,
  OrderManagementAnalyticsDto,
} from '../dto/order-management.dto';

@ApiTags('Financial Analytics - Order Management')
@Controller('financial-analytics/orders')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class OrderManagementController {
  constructor(
    private readonly orderManagementService: OrderManagementService,
  ) {}

  @Get('analytics')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get comprehensive order management analytics',
    description:
      'Retrieve detailed analytics about user orders including volume, frequency, order types, fill rates, and user segment analysis.',
  })
  @ApiQuery({
    name: 'tradingPair',
    required: false,
    type: String,
    description: 'Filter by trading pair',
    example: 'BTC/USDT',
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
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by order status',
    example: 'FILLED',
  })
  @ApiQuery({
    name: 'orderType',
    required: false,
    type: String,
    description: 'Filter by order type',
    example: 'LIMIT',
  })
  @ApiQuery({
    name: 'userSegment',
    required: false,
    type: String,
    description: 'Filter by user verification status',
    example: 'VERIFIED',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order management analytics retrieved successfully',
    type: OrderManagementAnalyticsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getOrderManagementAnalytics(
    @Query() queryDto: OrderManagementQueryDto,
  ): Promise<OrderManagementAnalyticsDto> {
    return this.orderManagementService.getOrderManagementAnalytics(queryDto);
  }

  @Get('user-details')
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Get user order details',
    description:
      'Retrieve detailed information about user orders including user details, order details, trading pair, amount, and time placed. Can filter by User ID, Order ID, or other parameters.',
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
    name: 'status',
    required: false,
    type: String,
    description: 'Filter by order status',
    example: 'FILLED',
  })
  @ApiQuery({
    name: 'orderType',
    required: false,
    type: String,
    description: 'Filter by order type',
    example: 'LIMIT',
  })
  @ApiQuery({
    name: 'tradingPair',
    required: false,
    type: String,
    description: 'Filter by trading pair',
    example: 'BTC/USDT',
  })
  @ApiQuery({
    name: 'userEmail',
    required: false,
    type: String,
    description: 'Filter by user email',
    example: 'user@example.com',
  })
  @ApiQuery({
    name: 'userId',
    required: false,
    type: String,
    description: 'Filter by user ID',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @ApiQuery({
    name: 'orderId',
    required: false,
    type: String,
    description: 'Filter by order ID',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User order details retrieved successfully',
    type: PaginatedUserOrderDetailsDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async getUserOrderDetails(
    @Query() queryDto: UserOrderDetailsQueryDto,
  ): Promise<PaginatedUserOrderDetailsDto> {
    return this.orderManagementService.getUserOrderDetails(queryDto);
  }

  @Put('force-cancel/:orderId')
  @HttpCode(HttpStatus.OK)
  @Permissions([{ page: 'financial-analytics', action: 'canview' }])
  @ApiOperation({
    summary: 'Force cancel an order (Risk Management)',
    description:
      'Force cancel an open order for risk management purposes. Only works on orders that are not already canceled, filled, or rejected.',
  })
  @ApiParam({
    name: 'orderId',
    required: true,
    type: String,
    description: 'ID of the order to cancel',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order successfully canceled',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Order successfully canceled' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Order not found',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Order not found' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Order cannot be canceled',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: 'Order cannot be canceled. Current status: FILLED' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions for financial analytics',
  })
  async forceCancelOrder(
    @Param('orderId') orderId: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      await this.orderManagementService.forceCancelOrder(orderId);
      return {
        success: true,
        message: 'Order successfully canceled',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}