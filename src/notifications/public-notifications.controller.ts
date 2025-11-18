import {
  Controller,
  Post,
  Body,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { SendEmailDto, TransactionNotificationDto } from './dtos/notification.dto';
import { TransactionNotificationService } from './transaction-notification.service';
import { SesEmailService } from './ses-email.service';

@ApiTags('Public Notifications')
@Controller('public-notifications')
export class PublicNotificationsController {
  constructor(
    private readonly transactionNotificationService: TransactionNotificationService,
    private readonly sesEmailService: SesEmailService,
  ) {}

  @Post('send-transaction-notification')
  @ApiOperation({
    summary: 'Test transaction notification (Public)',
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
          transactionHash: transactionNotificationDto.transactionHash!,
        },
      );
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }

  @Post('send-email')
  @ApiOperation({
    summary: 'Send email (Public)',
    description: 'Send an email using AWS Simple Email Service. This endpoint is publicly accessible.',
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
}