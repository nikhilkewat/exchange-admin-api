import {
  Controller,
  Post,
  Body,
  HttpStatus,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PushNotificationService } from './push-notification.service';
import { SesEmailService } from './ses-email.service';
import { SendNotificationDto, SendUserNotificationDto, RegisterDeviceDto, SendEmailDto, TransactionNotificationDto } from './dtos/notification.dto';
import { TransactionNotificationService } from './transaction-notification.service';

// Custom metadata key to skip authentication
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(
    private readonly pushNotificationService: PushNotificationService,
    private readonly sesEmailService: SesEmailService,
    private readonly transactionNotificationService: TransactionNotificationService,
  ) {}

  @Post('send-to-devices')
  @Permissions([{ page: 'notifications', action: 'canadd' }])
  @ApiOperation({
    summary: 'Send push notification to multiple devices',
    description: 'Send a push notification to a list of device IDs',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Notifications sent successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'number', example: 5 },
        failure: { type: 'number', example: 0 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async sendNotificationToDevices(
    @Body() sendNotificationDto: SendNotificationDto,
  ): Promise<{ success: number; failure: number }> {
    return this.pushNotificationService.sendNotificationToDevices(
      sendNotificationDto.deviceIds,
      sendNotificationDto.title,
      sendNotificationDto.body,
      sendNotificationDto.data,
    );
  }

  @Post('send-to-user')
  @Permissions([{ page: 'notifications', action: 'canadd' }])
  @ApiOperation({
    summary: 'Send push notification to all user devices',
    description: 'Send a push notification to all active devices of a specific user',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Notifications sent successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'number', example: 3 },
        failure: { type: 'number', example: 0 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async sendNotificationToUser(
    @Body() sendUserNotificationDto: SendUserNotificationDto,
  ): Promise<{ success: number; failure: number }> {
    return this.pushNotificationService.sendNotificationToUser(
      sendUserNotificationDto.userId,
      sendUserNotificationDto.title,
      sendUserNotificationDto.body,
      sendUserNotificationDto.data,
    );
  }

  @Post('register-device')
  @Permissions([{ page: 'notifications', action: 'canadd' }])
  @ApiOperation({
    summary: 'Register a device for push notifications',
    description: 'Register a device with its FCM token for push notifications',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device registered successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async registerDevice(
    @Body() registerDeviceDto: RegisterDeviceDto,
  ): Promise<{ success: boolean }> {
    const result = await this.pushNotificationService.registerDevice(
      registerDeviceDto.userId,
      registerDeviceDto.deviceId,
      registerDeviceDto.fcmToken,
    );
    return { success: result };
  }

  @Post('unregister-device')
  @Permissions([{ page: 'notifications', action: 'canadd' }])
  @ApiOperation({
    summary: 'Unregister a device',
    description: 'Mark a device as inactive to stop receiving push notifications',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Device unregistered successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async unregisterDevice(
    @Body() registerDeviceDto: RegisterDeviceDto,
  ): Promise<{ success: boolean }> {
    const result = await this.pushNotificationService.unregisterDevice(
      registerDeviceDto.deviceId,
    );
    return { success: result };
  }

  @Post('send-email')
  @Permissions([{ page: 'notifications', action: 'canadd' }])
  @ApiOperation({
    summary: 'Send email using AWS SES',
    description: 'Send an email using AWS Simple Email Service',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Email sent successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request - invalid input data',
  })
  async sendEmail(
    @Body() sendEmailDto: SendEmailDto,
  ): Promise<{ success: boolean }> {
    const result = await this.sesEmailService.sendEmail(
      sendEmailDto.to,
      sendEmailDto.subject,
      sendEmailDto.body,
      sendEmailDto.from,
    );
    return { success: result };
  }

  @Post('send-transaction-notification')
  @Public() // Mark this endpoint as public
  @ApiOperation({
    summary: 'Test transaction notification',
    description: 'Send a test transaction notification (deposit/withdrawal) with HTML email template. This endpoint is publicly accessible.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction notification sent successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request - invalid input data',
  })
  async sendTransactionNotification(
    @Body() transactionNotificationDto: TransactionNotificationDto,
  ): Promise<{ success: boolean }> {
    try {
      await this.transactionNotificationService.sendTransactionSuccessNotification(
        transactionNotificationDto.userId,
        transactionNotificationDto.userEmail,
        {
          type: transactionNotificationDto.type,
          amount: transactionNotificationDto.amount,
          asset: transactionNotificationDto.asset,
          transactionId: transactionNotificationDto.transactionId,
          fee: transactionNotificationDto.fee,
          balance: transactionNotificationDto.balance,
          userName: transactionNotificationDto.userName,
          transactionHash:transactionNotificationDto?.transactionHash!
        },
      );
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }
}