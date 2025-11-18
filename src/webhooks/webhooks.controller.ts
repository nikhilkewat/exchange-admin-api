import { Controller, Post, Body, Headers, Logger, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WebhooksService } from './webhooks.service';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly webhooksService: WebhooksService) { }

  @Post('fireblocks')
  @ApiOperation({ summary: 'Fireblocks webhook endpoint' })
  @ApiResponse({ status: 200, description: 'Webhook received successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async handleFireblocksWebhook(
    @Body() body: any,
    @Headers() headers: any,
  ): Promise<{ status: string }> {
    // Process the webhook data
    console.log('Received Fireblocks webhook:', body);
    await this.webhooksService.processFireblocksWebhook(body, headers);

    return { status: 'received' };
  }

  @Post('fireblocks_local')
  @ApiOperation({ summary: 'Fireblocks webhook endpoint' })
  @ApiResponse({ status: 200, description: 'Webhook received successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async handleFireblocksWebhook_local(
    @Body() body: any,
    @Headers() headers: any,
  ): Promise<{ status: string }> {
    // Process the webhook data
    let d = {
      id: '4151676b-c0a4-4f09-8731-6750be4d1645',
      resourceId: 'b7de43a8-9324-4188-b067-25efaacbbbb8',
      workspaceId: '00b09dde-9d0e-404d-af3b-a014058c23e4',
      eventType: 'transaction.created',
      createdAt: 1758974498020,
      data: {
        id: 'b7de43a8-9324-4188-b067-25efaacbbbb8',
        createdAt: 1758974497913,
        lastUpdated: 1758974497930,
        assetId: 'ETH_TEST5',
        source: {
          id: '',
          type: 'UNKNOWN',
          name: 'External',
          subType: ''
        },
        destination: {
          id: '34',
          type: 'VAULT_ACCOUNT',
          name: 'a5b74d09-ba52-4a2c-8353-5315b4df838f',
          subType: ''
        },
        amount: 0.004,
        fee: 0.000031500000189,
        networkFee: 0.000031500000189,
        netAmount: 0.004,
        sourceAddress: '0x891495460457A59c917153e4C376A0cbB88E1D75',
        destinationAddress: '0xCbEB81B73AeFABe2786548d79EC8d92961d80c09',
        destinationAddressDescription: '',
        destinationTag: '',
        status: 'CONFIRMING',
        txHash: '0x3e71f602379811b0e0d36bf2dde72682dcc8b69fd5e614202b703eb0c4c4d582',
        subStatus: 'PENDING_BLOCKCHAIN_CONFIRMATIONS',
        signedBy: [],
        createdBy: '',
        rejectedBy: '',
        amountUSD: 16.014937074108513,
        addressType: '',
        note: '',
        exchangeTxId: '',
        requestedAmount: 0.004,
        feeCurrency: 'ETH_TEST5',
        operation: 'TRANSFER',
        customerRefId: null,
        numOfConfirmations: 1,
        amountInfo: {
          amount: '0.004',
          requestedAmount: '0.004',
          netAmount: '0.004',
          amountUSD: '16.014937074108514'
        },
        feeInfo: {
          networkFee: '0.000031500000189',
          gasPrice: '1.500000009'
        },
        destinations: [],
        externalTxId: null,
        blockInfo: {
          blockHeight: '9290970',
          blockHash: '0xe9d56041d604fad2e16e29914914263980774080631b5d98bc5810ad17e616e0'
        },
        signedMessages: [],
        index: 0,
        assetType: 'BASE_ASSET'
      }
    };
    await this.webhooksService.processFireblocksWebhook_local(d, headers);

    return { status: 'received' };
  }

  @Get()
  @ApiOperation({ summary: 'Get all Fireblocks webhooks' })
  @ApiResponse({ status: 200, description: 'List of webhooks retrieved successfully' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async getFireblocksWebhooks(): Promise<any> {
    return await this.webhooksService.getFireblocksWebhooks();
  }
}