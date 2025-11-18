import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';

import { BeneficiaryState, DepositState, WalletStatus, WithdrawState } from '@prisma/client';
import * as crypto from 'crypto';
import { WalletTransactionDto } from './dto/wallet-transaction.dto';
import { CreateLedgerBalanceDto, LedgerBalanceDto } from './dto/ledger-balance.dto';
import { PushNotificationService } from '../notifications/push-notification.service';
import { TransactionNotificationService } from '../notifications/transaction-notification.service';
import { ConfigService } from '@nestjs/config';
import { fireblocks, fireblocksClass } from './fireblock';
import { PeerType } from 'fireblocks-sdk';
import { BigNumber } from 'bignumber.js';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrdersPrismaService } from 'src/prisma/orders-prisma.service'; // Add this import

// Define interfaces for Fireblocks webhook data
interface FireblocksWebhookBody {
  id: string;
  resourceId: string;
  workspaceId: string;
  eventType: string;
  createdAt: number;
  data: any;
}

interface FireblocksTransactionData {
  id: string;
  assetId: string;
  amount: number;
  fee: number;
  destination: {
    type: string;
    id: string;
  };
  destinationAddress: string;
  destinationTag?: string;
  txHash?: string;
  status: string;
  subStatus?: string;
  extraParameters?: {
    withdrawId?: string;
    address?: string;
    isSweepTransaction?: boolean;
    walletAddress?: any;
    amount: any;
    beneficiaryId: any;
    operation: any;
    withdrawWalletAddress: any;
    amountWithFee: any
  };
  sourceAddress: string;
  numOfConfirmations: number;
  blockInfo?: {
    blockHeight?: string,
    blockHash?: string
  },
}

@Injectable()
export class WebhooksService {
  private webhookSecret: string;

  constructor(
    private prisma: PrismaService,
    private ordersPrisma: OrdersPrismaService, // Add this
    private configService: ConfigService,
    private pushNotificationService: PushNotificationService,
    private transactionNotificationService: TransactionNotificationService,
  ) {
    // this.webhookSecret = this.configService.get('FIREBLOCKS_WEBHOOK_SECRET');
  }

  private readonly logger = new Logger(WebhooksService.name);

  async processFireblocksWebhook(body: FireblocksWebhookBody, headers: any): Promise<void> {
    try {
      this.logger.log('Processing Fireblocks webhook (local):', {
        eventType: body.eventType,
        transactionId: body.id
      });

      // Validate required fields
      if (!body.eventType) {
        this.logger.warn('Missing eventType in Fireblocks webhook');
        return;
      }

      switch (body.eventType) {
        case 'transaction.created':
          await this.handleTransactionCreated(body);
          break;
        case 'transaction.status.updated':
          await this.handleTransactionStatusUpdated(body);
          break;
        case 'VAULT_ACCOUNT_CREATED':
          this.logger.log('New vault account created:', body);
          break;
        default:
          this.logger.log(`Unhandled Fireblocks event type: ${body.eventType}`, body);
      }
    } catch (error) {
      this.logger.error('Error processing Fireblocks webhook:', error);
      throw error;
    }
  }
  async processFireblocksWebhook_local(body: FireblocksWebhookBody, headers: any): Promise<void> {
    try {
      this.logger.log('Processing Fireblocks webhook (local):', {
        eventType: body.eventType,
        transactionId: body.id
      });

      // Validate required fields
      if (!body.eventType) {
        this.logger.warn('Missing eventType in Fireblocks webhook');
        return;
      }

      switch (body.eventType) {
        case 'transaction.created':
          await this.handleTransactionCreated(body);
          break;
        case 'transaction.status.updated':
          await this.handleTransactionStatusUpdated(body);
          break;
        case 'VAULT_ACCOUNT_CREATED':
          this.logger.log('New vault account created:', body);
          break;
        default:
          this.logger.log(`Unhandled Fireblocks event type: ${body.eventType}`, body);
      }
    } catch (error) {
      this.logger.error('Error processing Fireblocks webhook:', error);
      throw error;
    }
  }

  private async handleTransactionCreated(body: FireblocksWebhookBody): Promise<void> {
    try {
      const transactionData: FireblocksTransactionData = body.data;

      // Log the webhook data
      const webhookRecord = await this.prisma.fireblock_webhooks.create({
        data: {
          fireblock_id: body.id,
          resourceid: body.resourceId,
          workspaceid: body.workspaceId,
          eventtype: body.eventType,
          createdat: new Date(body.createdAt),
          data: JSON.stringify(body.data),
          txhash: transactionData.txHash || null,
        }
      });

      this.logger.log('Fireblocks webhook record created:', { id: webhookRecord.id });

      // Check if this is a deposit (vault account destinationf
      if (transactionData.extraParameters?.isSweepTransaction) {
        this.logger.log("Sweep transaction detected");

      }
      else {
        if (transactionData.destination?.type === 'VAULT_ACCOUNT') {
          console.log("Deposit detected, processing...");
          await this.processDeposit(transactionData, webhookRecord.id);
        } else {
          this.logger.log("Non-deposit transaction detected");
        }
      }

      this.logger.log('Transaction created processing completed');
    } catch (error) {
      this.logger.error('Error handling transaction.created event:', error);
      throw error;
    }
  }

  private async handleTransactionStatusUpdated(body: FireblocksWebhookBody): Promise<void> {
    try {
      const transactionData: FireblocksTransactionData = body.data;

      // Log the webhook data
      const webhookRecord = await this.prisma.fireblock_webhooks.create({
        data: {
          fireblock_id: body.id,
          resourceid: body.resourceId,
          workspaceid: body.workspaceId,
          eventtype: body.eventType,
          createdat: new Date(body.createdAt),
          data: JSON.stringify(body.data),
          txhash: transactionData.txHash || null,
        }
      });

      this.logger.log('Fireblocks webhook record created for status update:', { id: webhookRecord.id });
      console.log('Fireblocks webhook record created for status update:', { id: webhookRecord.id });

      // Handle deposit transactions (vault account destination)
      if (transactionData?.extraParameters?.isSweepTransaction) {
        console.log("Sweep transaction detected in status update");
        if (transactionData.status.toLowerCase() === "completed") {
          console.log("Processing sweep transaction", transactionData);
          await this.processCreateWithdrawTransaction(transactionData);
        }
        else if (transactionData.status.toLowerCase() === "failed") {
          {
            console.log("Failed sweep transaction, updating withdrawal status if applicable", transactionData);
            await this.prisma.withdraws.update({
              where: { id: transactionData?.extraParameters?.withdrawId },
              data: {
                state: WithdrawState.REJECTED,
                additional_comments: `${transactionData?.status}-${transactionData?.subStatus}`
              }
            })
          }
        }
        else {
          console.log("Ignoring sweep transaction status update", transactionData?.status);
        }

      } else {
        if (transactionData.destination?.type === 'VAULT_ACCOUNT') {
          this.logger.log("Status update for deposit transaction detected");
          await this.processDepositStatusUpdate(transactionData, webhookRecord.id);
        }
        // Handle withdrawal transactions
        else if (transactionData.extraParameters?.withdrawId) {
          this.logger.log("Status update for withdrawal transaction", {
            withdrawId: transactionData.extraParameters.withdrawId,
            status: transactionData.status
          });

          await this.processWithdrawalStatusUpdate(transactionData);
        } else {
          this.logger.log("Status update for unrecognized transaction type", {
            destinationType: transactionData.destination?.type,
            hasWithdrawId: !!transactionData.extraParameters?.withdrawId
          });
        }
      }
    } catch (error) {
      this.logger.error('Error handling transaction.status.updated event:', error);
      throw error;
    }
  }

  private async processDeposit(transactionData: FireblocksTransactionData, webhookId: string): Promise<void> {
    try {
      const { amount, subStatus } = transactionData;

      // Find user wallet
      const userWallet = await this.prisma.userWallet.findFirst({
        where: {
          OR: [
            { address: transactionData.destinationAddress },
            { legacyAddress: transactionData.destinationAddress }
          ],
          assetId: transactionData.assetId,
          ...(transactionData.destinationTag && { tag: transactionData.destinationTag })
        },
        include: {
          Coins: true,
          Users: true
        }
      });


      // Handle case where no user wallet is found
      if (!userWallet) {
        this.logger.warn('No user wallet found for deposit', {
          destinationAddress: transactionData.destinationAddress,
          destinationTag: transactionData.destinationTag
        });

        await this.prisma.fireblock_webhooks.update({
          where: { id: webhookId },
          data: { additional_comments: 'No user wallet found for this deposit' }
        });
        return;
      }

      // Handle case where no user is associated with the wallet
      if (!userWallet.userId) {
        this.logger.warn('No user associated with wallet', { walletId: userWallet.id });

        await this.prisma.fireblock_webhooks.update({
          where: { id: webhookId },
          data: { additional_comments: 'No user associated with this wallet' }
        });
        return;
      }

      // Initialize deposit state and comments
      let state: WithdrawState = WithdrawState.PENDING;
      let additionalComments = transactionData.subStatus;

      // Validate coin association
      if (!userWallet.Coins) {
        this.logger.warn('No coin associated with wallet', { walletId: userWallet.id, coinId: userWallet.coinId });

        await this.prisma.fireblock_webhooks.update({
          where: { id: webhookId },
          data: { additional_comments: 'No coin associated with this wallet' }
        });
        state = WithdrawState.REJECTED;
        additionalComments += 'No coin associated with this wallet.';
      }
      // Check minimum deposit amount
      else if (userWallet.Coins.minDepositAmount && amount < userWallet.Coins.minDepositAmount) {
        this.logger.warn('Deposited amount is less than minimum required', {
          amount,
          minDepositAmount: userWallet.Coins.minDepositAmount
        });

        state = WithdrawState.REJECTED;
        additionalComments += `Deposited amount (${amount}) is less than the minimum required (${userWallet.Coins.minDepositAmount}).`;
      }


      // Create deposit record
      const depositId = crypto.randomUUID();
      await this.prisma.deposits.create({
        data: {
          id: depositId,
          amount: transactionData.amount,
          userId: userWallet.userId,
          coinId: userWallet.coinId,
          state: state,
          fee: transactionData.fee || 0,
          additional_comments: additionalComments,
          fireblock_id: transactionData.id,
          txnhash: transactionData.txHash,
          address: transactionData.sourceAddress,
          blockNumber: transactionData.numOfConfirmations
        }
      });

      this.logger.log('Deposit record created', { depositId, state, additionalComments });
    } catch (error) {
      this.logger.error('Error processing deposit:', error);
      throw error;
    }
  }

  private async processDepositStatusUpdate(transactionData: FireblocksTransactionData, webhookId: string): Promise<void> {
    try {
      // For deposit status updates, we might want to update the corresponding deposit record
      // based on the transaction hash or Fireblocks ID
      if (transactionData.txHash) {
        const { amount } = transactionData;
        const deposit = await this.prisma.deposits.findFirst({
          where: {
            txnhash: transactionData.txHash
          }
        });

        if (deposit) {
          // Map Fireblocks status to our deposit state
          let newState = this.mapFireblocksStatusToWithdrawState(transactionData.status) || WithdrawState.PENDING;

          // Find user wallet
          const userWallet = await this.prisma.userWallet.findFirst({
            where: {
              OR: [
                { address: transactionData.destinationAddress },
                { legacyAddress: transactionData.destinationAddress }
              ],
              assetId: transactionData.assetId,
              ...(transactionData.destinationTag && { tag: transactionData.destinationTag })
            },
            include: {
              Coins: true,
              Users: true
            }
          });
          // Handle case where no user wallet is found
          if (!userWallet) {
            this.logger.warn('No user wallet found for deposit', {
              destinationAddress: transactionData.destinationAddress,
              destinationTag: transactionData.destinationTag
            });

            await this.prisma.fireblock_webhooks.update({
              where: { id: webhookId },
              data: { additional_comments: 'No user wallet found for this deposit' }
            });
            return;
          }

          // Handle case where no user is associated with the wallet
          if (!userWallet.userId) {
            this.logger.warn('No user associated with wallet', { walletId: userWallet.id });

            await this.prisma.fireblock_webhooks.update({
              where: { id: webhookId },
              data: { additional_comments: 'No user associated with this wallet' }
            });
            return;
          }

          // Initialize deposit state and comments
          let state: WithdrawState = WithdrawState.PENDING;
          let additionalComments = '';

          // Validate coin association
          if (!userWallet.Coins) {
            this.logger.warn('No coin associated with wallet', { walletId: userWallet.id, coinId: userWallet.coinId });

            await this.prisma.fireblock_webhooks.update({
              where: { id: webhookId },
              data: { additional_comments: 'No coin associated with this wallet' }
            });
            state = WithdrawState.REJECTED;
            additionalComments = 'No coin associated with this wallet.';
          }
          // Check minimum deposit amount
          else if (userWallet.Coins.minDepositAmount && amount < userWallet.Coins.minDepositAmount) {
            this.logger.warn('Deposited amount is less than minimum required', {
              amount,
              minDepositAmount: userWallet.Coins.minDepositAmount
            });

            state = WithdrawState.REJECTED;
            additionalComments = `Deposited amount (${amount}) is less than the minimum required (${userWallet.Coins.minDepositAmount}).`;
          }
          else
            state = newState as WithdrawState

          console.log("UPDATE DEPOSIT HASH", state)
          // Update deposit status
          await this.prisma.deposits.update({
            where: { id: deposit.id },
            data: {
              state: state as DepositState,
              ...(transactionData.status === "COMPLETED" && { completedAt: new Date() }),
            }
          });

          if (state === WithdrawState.COMPLETED) {
            await this.updateUserWallet({ userWallet, amount })
            await this.createUserWalletTransaction(userWallet.id, amount, amount, true, "DEPOSIT", deposit.id)

            // Add ledger balance entry for completed deposit
            await this.createLedgerBalance({
              operation: "DEPOSIT",
              amount: new BigNumber(amount).toNumber(),
              userId: userWallet.userId,
              fee: transactionData.fee || 0,
              userBalance: userWallet.maxBalance + amount,
              coinId: userWallet.coinId,
            })

            // Send push notification for successful deposit
            await this.sendTransactionNotification(
              userWallet.userId,
              'DEPOSIT',
              amount,
              userWallet.coinId,
              deposit.id,
              transactionData.txHash || ''
            );
          }

          this.logger.log("Deposit status updated", {
            depositId: deposit.id,
            oldState: deposit.state,
            newState: newState,
            txHash: transactionData.txHash
          });
        } else {
          this.logger.warn("No deposit found for transaction hash", { txHash: transactionData.txHash });

          // Update webhook record with additional comment
          await this.prisma.fireblock_webhooks.update({
            where: { id: webhookId },
            data: { additional_comments: `No deposit found for transaction hash: ${transactionData.txHash}` }
          });
        }
      } else {
        this.logger.warn("No transaction hash in deposit status update");

        // Update webhook record with additional comment
        await this.prisma.fireblock_webhooks.update({
          where: { id: webhookId },
          data: { additional_comments: 'No transaction hash in deposit status update' }
        });
      }
    } catch (error) {
      this.logger.error('Error processing deposit status update:', error);
      throw error;
    }
  }

  private async processWithdrawalStatusUpdate(transactionData: FireblocksTransactionData): Promise<void> {
    try {
      const mappedState = this.mapFireblocksStatusToWithdrawState(transactionData.status);

      // Update withdrawal status
      const updatedWithdrawal = await this.prisma.withdraws.update({
        where: {
          id: transactionData.extraParameters!.withdrawId,
        },
        data: {
          state: mappedState as WithdrawState || WithdrawState.PROCESSING,
          transactionHash: transactionData.txHash || null,
          ...(transactionData.status === "COMPLETED" && { completedAt: new Date() }),
        }
      });


      console.log("LINE 500", transactionData)
      if (mappedState === WithdrawState.COMPLETED) {
        const userWallet = await this.prisma.userWallet.findFirst({
          // where: {
          //   OR: [
          //     { address: transactionData?.extraParameters?.address },
          //     { legacyAddress: transactionData?.extraParameters?.address }
          //   ],
          //   assetId: transactionData.assetId,
          //   //...(transactionData.destinationTag && { tag: transactionData.destinationTag })
          // },
          where: {
            id: transactionData?.extraParameters?.address,
            assetId: transactionData.assetId,
            //...(transactionData.destinationTag && { tag: transactionData.destinationTag })
          },
          include: {
            Coins: true,
            Users: true
          }
        });
        console.log("UPDATED USER WALLET BEFORE WITHDRAWAL", userWallet)

        const balance = new BigNumber(userWallet?.maxBalance!).minus(new BigNumber(transactionData.extraParameters?.amountWithFee)).toNumber();
        const updatedUserWallet = await this.prisma.userWallet.update({
          where: { id: userWallet?.id, },
          data: { maxBalance: balance < 0 ? 0 : balance },
        });


        console.log("UPDATED USER WALLET AFTER WITHDRAWAL", updatedUserWallet)

        //await this.updateUserWallet({ userWallet, amount: transactionData.amount })

        await this.createUserWalletTransaction(userWallet?.id!, (transactionData?.extraParameters?.amountWithFee * -1), transactionData?.extraParameters?.amountWithFee, true, "WITHDRAW", transactionData.extraParameters!.withdrawId);

        // Add ledger balance entry for completed withdrawal
        await this.createLedgerBalance({
          operation: "WITHDRAW",
          amount: new BigNumber(transactionData?.extraParameters?.amountWithFee).toNumber(),
          userId: userWallet?.userId,
          fee: transactionData.fee,
          userBalance: balance,
          coinId: userWallet?.coinId,
        });

        // Send push notification for successful withdrawal
        if (userWallet?.userId && userWallet?.coinId && transactionData.extraParameters?.withdrawId) {
          await this.sendTransactionNotification(
            userWallet.userId,
            'WITHDRAW',
            transactionData.amount,
            userWallet.coinId,
            transactionData.extraParameters.withdrawId,
            transactionData.txHash || ''
          );
        }
      }

      this.logger.log("Withdrawal status updated", {
        withdrawalId: transactionData.extraParameters!.withdrawId,
        oldState: updatedWithdrawal.state,
        newState: mappedState || WithdrawState.PENDING,
        txHash: transactionData.txHash
      });
    } catch (error) {
      this.logger.error('Error processing withdrawal status update:', error);
      throw error;
    }
  }

  async withdraw(
    walletId: string,
    amount: number,
    beneficiaryId?: string,
    operation?: string,
    withdrawId?: string
  ) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    console.log("WITHDRAW FUNCTION -- LINE 579 ---", walletId, amount, beneficiaryId, operation, withdrawId)
    const userWallet = await this.prisma.userWallet.findUnique({
      where: { id: walletId },
      include: { Coins: true },
    });

    console.log("WITHDRAW FUNCTION -- LINE 585 ---", userWallet);
    if (!userWallet || userWallet.status !== WalletStatus.ACTIVE) {
      throw new NotFoundException(`Wallet ${walletId} not found or inactive`);
    }

    const withdrawFee = userWallet.Coins.withdrawFee || 0;
    const totalAmount = amount - withdrawFee;

    console.log("WITHDRAW FUNCTION -- LINE 577 ---", amount, withdrawFee, totalAmount);

    if (userWallet.maxBalance < totalAmount) {
      throw new BadRequestException('Insufficient balance for withdrawal');
    }

    let beneficiary;
    if (beneficiaryId) {
      beneficiary = await this.prisma.beneficiaries.findUnique({
        where: { id: beneficiaryId, state: BeneficiaryState.ACTIVE },
      });
      if (!beneficiary) {
        throw new NotFoundException(
          `Active beneficiary ${beneficiaryId} not found`,
        );
      }
    }


    // const withdraw = await this.prisma.withdraws.create({
    //   data: {
    //     id: crypto.randomUUID(),
    //     userId: userWallet.userId,
    //     coinId: userWallet.coinId,
    //     amount,
    //     fee: withdrawFee,
    //     sourceWalletAddress: beneficiary?.address || userWallet.id,
    //     state: WithdrawState.PENDING,
    //     beneficiaryId,
    //   },
    // });

    const updatedUserWallet = await this.prisma.userWallet.update({
      where: { id: walletId },
      data: { maxBalance: userWallet.maxBalance },
    });

    // await prisma.userWalletTransaction.create({
    //   data: {
    //     id: crypto.randomUUID(),
    //     walletId,
    //     operations: operation,
    //     isAddition: false,
    //     value: amount,
    //     signedValue: -totalAmount,
    //     orderId: withdraw.id,
    //   },
    // });




    console.log("WITHDRAW FUNCTION -- LINE 631", updatedUserWallet);
    return {
      ...userWallet,
      withdrawId: withdrawId,
      maxBalance: updatedUserWallet.maxBalance,
      withdrawFees: withdrawFee,
      operation: operation || 'WITHDRAW',
      withdrawAmount: totalAmount,
      beneficiaryId: beneficiaryId || '',

    };
  }

  async getConfigKeyValue(configKey) {
    try {
      let appConfig = await this.prisma.appConfig.findFirst({
        where: {
          key: configKey,
        },
      });

      const config = {};
      const { key, value, type }: any = appConfig;
      if (type === 'STRING') {
        config[key] = value;
      }

      if (type === 'NUMBER') {
        config[key] = Number(value);
      }

      if (type === 'OBJECT') {
        config[key] = JSON.parse(value);
      }

      // console.log('config', { config, isValidConfig: true });

      return { key: key, value: config[key], isValidConfig: true };
    } catch (error) {
      return { value: null };
    }
  }

  /**
   * Get all Fireblocks webhooks
   * @returns List of webhooks
   */
  async getFireblocksWebhooks(): Promise<any> {
    try {
      // Using the fireblocksClass (new SDK) to get webhooks
      const webhooks = await fireblocksClass.webhooksV2.getWebhooks({order:'DESC'});
      return webhooks;
    } catch (error) {
      this.logger.error('Error getting Fireblocks webhooks:', error);
      throw error;
    }
  }

  async createWithDrawTransaction(
    assetId,
    vaultId,
    withdrawAddress,
    amount,
    notes,
    type = 'EVM',
    extraParams = null
  ) {

    console.log("CREATE WITHDRAW TRANSACTION FUNCTION -- LINE 684", assetId, vaultId, withdrawAddress, amount, notes, type, extraParams)

    const { withdrawId, extraParameters } = extraParams!;
    const { isSweepTransaction, ...others } = extraParameters as any;

    let withdrawAssetId = assetId;
    if (type === 'EVM') {
      const { assets } = await fireblocks.getVaultAccountById(vaultId);
      const balanceAsset = assets?.find(
        (asset) => Number(asset.total) > 0 && asset.id === assetId,
      );
      withdrawAssetId = balanceAsset?.id;
    }


    const withdrawaddresswithtag=withdrawAddress.split(":");
    console.log("CREATE WITHDRAW TRANSACTION FUNCTION -- LINE 699", {
      assetId: withdrawAssetId,
      source: {
        id: vaultId,
        type: PeerType.VAULT_ACCOUNT,
      },
      destination: {
        oneTimeAddress: {
          address: withdrawaddresswithtag[0],
          ...(withdrawaddresswithtag.length>1 && {tag:withdrawaddresswithtag[1]})
        },
        type: PeerType.ONE_TIME_ADDRESS,
      },
      amount: new BigNumber(amount).toString(),
      note: notes,
      failOnLowFee: true,
      ...(extraParams !== null && { extraParameters: others })

    })

    const data = await fireblocks.createTransaction({
      assetId: withdrawAssetId,
      source: {
        id: vaultId,
        type: PeerType.VAULT_ACCOUNT,
      },
      destination: {
        oneTimeAddress: {
          address: withdrawaddresswithtag[0],
          ...(withdrawaddresswithtag.length>1 && {tag:withdrawaddresswithtag[1]})
        },
        type: PeerType.ONE_TIME_ADDRESS,
      },
      amount: new BigNumber(amount).toString(),
      note: notes,
      failOnLowFee: true,
      ...(extraParams !== null && { extraParameters: others })

    });

    return data;

  }

  private async processCreateWithdrawTransaction(transactionData: FireblocksTransactionData): Promise<void> {
    try {


      const { extraParameters } = transactionData;


      const data: any = await this.withdraw(extraParameters?.walletAddress, new BigNumber(extraParameters?.amount).toNumber(), extraParameters?.beneficiaryId, extraParameters?.operation || "WITHDRAW", extraParameters?.withdrawId);
   

      const key = `WITHDRAW_ADDRESS_${data?.Coins?.symbol}`;
      const { value: walletWithdrawAddress } =
        await this.getConfigKeyValue(key);


      const wallet = await this.prisma.userWallet.findUnique({
        where: {
          id: extraParameters?.walletAddress,
        },
      });   

      const fbData = await this.createWithDrawTransaction(
        wallet?.assetId,
        data?.Coins?.hotWalletVaultAccountId,
        extraParameters?.withdrawWalletAddress ?? walletWithdrawAddress,
        extraParameters?.amount,
        JSON.stringify({ withdrawId: extraParameters?.withdrawId }),
        data?.Coins?.bifurcation || '',
        { ...data, extraParameters: { ...extraParameters, address: extraParameters?.walletAddress } }
      );

      await this.prisma.withdraws.update({
        where: { id: extraParameters?.withdrawId },
        data: {
          fireblock_id: fbData.id,
          additional_comments: `${fbData.status}`
        }
      })

      if (!data?.id) {
        throw new BadRequestException('Withdrawal failed');
      }
    } catch (error) {
      this.logger.error('Error processing withdrawal status update:', error);
      throw error;
    }
  }

  private mapFireblocksStatusToWithdrawState(status: string): WithdrawState | DepositState | null {
    // Map Fireblocks status to our WithdrawState enum
    switch (status) {
      case 'PENDING_SIGNATURE':
      case 'PENDING_AUTHORIZATION':
        return WithdrawState.PENDING;
      case 'SUBMITTED':
      case 'QUEUED':
      case 'PENDING_SCREENING':
      case 'PENDING_3RD_PARTY_MANUAL_APPROVAL':
      case 'PENDING_3RD_PARTY':
        return WithdrawState.PROCESSING;
      case 'CONFIRMING':
      case 'CONFIRMED':
      case 'COMPLETED':
        return WithdrawState.COMPLETED;
      case 'REJECTED':
      case 'CANCELLED':
      case 'FAILED':
        return WithdrawState.REJECTED;
      default:
        return null;
    }
  }


  private async updateUserWallet({ userWallet, amount }) {
    try {
      this.logger.log('Updating user wallet balance', {
        walletId: userWallet.id,
        currentBalance: userWallet.maxBalance,
        amountToAdd: amount,
        newBalance: userWallet.maxBalance + amount
      });

      const updateWalletBalance = await this.prisma.userWallet.update({
        where: { id: userWallet.id },
        data: {
          maxBalance: {
            increment: amount
          }
        },
      });

      this.logger.log('User wallet balance updated successfully', {
        walletId: userWallet.id,
        previousBalance: userWallet.maxBalance,
        amountAdded: amount,
        newBalance: updateWalletBalance.maxBalance
      });

      return updateWalletBalance;
    } catch (error) {
      this.logger.error('Error updating user wallet balance', {
        walletId: userWallet.id,
        amount: amount,
        error: error.message
      });
      throw new Error(`Failed to update wallet balance: ${error.message}`);
    }
  }

  /**
   * Create a ledger balance entry
   * @param createLedgerBalanceDto - The data for the ledger balance entry
   * @returns The created ledger balance entry
   */
  async createLedgerBalance(createLedgerBalanceDto: CreateLedgerBalanceDto): Promise<LedgerBalanceDto> {
    try {
      this.logger.log('Creating ledger balance entry', createLedgerBalanceDto);

      const ledgerBalance = await this.prisma.ledger_balance.create({
        data: {
          id: crypto.randomUUID(),
          operation: createLedgerBalanceDto.operation,
          amount: createLedgerBalanceDto.amount,
          user_id: createLedgerBalanceDto.userId,
          fee: createLedgerBalanceDto.fee,
          gas_fee: createLedgerBalanceDto.gasFee,
          commission: createLedgerBalanceDto.commission,
          user_balance: createLedgerBalanceDto.userBalance,
          coin_id: createLedgerBalanceDto.coinId,
          created_at: new Date(),
        },
      });

      this.logger.log('Ledger balance entry created successfully', {
        ledgerBalanceId: ledgerBalance.id,
        userId: ledgerBalance.user_id,
      });

      // Return the created ledger balance with proper typing
      return {
        id: ledgerBalance.id,
        operation: ledgerBalance.operation || undefined,
        amount: ledgerBalance.amount || undefined,
        userId: ledgerBalance.user_id || undefined,
        fee: ledgerBalance.fee || undefined,
        gasFee: ledgerBalance.gas_fee || undefined,
        commission: ledgerBalance.commission || undefined,
        userBalance: ledgerBalance.user_balance || undefined,
        coinId: ledgerBalance.coin_id || undefined,
        createdAt: ledgerBalance.created_at || new Date(),
      };
    } catch (error) {
      this.logger.error('Error creating ledger balance entry', {
        ...createLedgerBalanceDto,
        error: error.message,
      });
      throw new Error(`Failed to create ledger balance entry: ${error.message}`);
    }
  }

  async createUserWalletTransaction(
    walletId: string,
    signedValue: number,
    value: number,
    isAddition: boolean,
    operations: "DEPOSIT" | "WITHDRAW" | "TRANSFER" | "TRANSFER_FROM_USER" | "TRADE" | "BUY" | "SELL",
    orderId: string = '',
  ): Promise<any> {
    try {
      this.logger.log('Creating user wallet transaction', {
        walletId,
        signedValue,
        value,
        isAddition,
        operations,
        orderId,
      });

      const transaction = await this.prisma.userWalletTransaction.create({
        data: {
          id: crypto.randomUUID(),
          walletId,
          signedValue,
          value: new BigNumber(value).toNumber(),
          isAddition,
          operations,
          orderId,
        },
      });

      this.logger.log('User wallet transaction created successfully', {
        transactionId: transaction.id,
        walletId: transaction.walletId,
      });

      // Return the created transaction with proper typing
      return {
        id: transaction.id,
        walletId: transaction.walletId,
        signedValue: parseFloat(transaction.signedValue.toString()),
        value: new BigNumber(transaction.value).toString(),
        isAddition: transaction.isAddition,
        operations: transaction.operations,
        orderId: transaction.orderId || undefined,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt || undefined,
      };
    } catch (error) {
      this.logger.error('Error creating user wallet transaction', {
        walletId,
        signedValue,
        value,
        isAddition,
        operations,
        orderId,
        error: error.message,
      });
      throw new Error(`Failed to create wallet transaction: ${error.message}`);
    }
  }

  /**
   * Send push notification for successful deposit or withdrawal
   * @param userId The user ID
   * @param type The transaction type (DEPOSIT or WITHDRAW)
   * @param amount The transaction amount
   * @param coinId The coin identifier
   * @param transactionId The transaction identifier
   */
  private async sendTransactionNotification(
    userId: string,
    type: 'DEPOSIT' | 'WITHDRAW',
    amount: number,
    coinId: string,
    transactionId: string,
    transactionHash:string = ''
  ): Promise<void> {
    try {
      // Get user details for personalized notification
      const user = await this.prisma.users.findUnique({
        where: { id: userId },
      });

      // Get user wallet for balance information
      const userWallet = await this.prisma.userWallet.findFirst({
        where: { 
          userId: userId,
          coinId: coinId
        },
        include:{
          Coins: true
        }
      });

      // Send enhanced notification with HTML email
      await this.transactionNotificationService.sendTransactionSuccessNotification(
        userId,
        user?.email || '',
        {
          type,
          amount,
          asset: userWallet?.Coins.symbol!,
          transactionId,
          balance: userWallet?.maxBalance || 0,
          userName: user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User',
          transactionHash
        }
      );

      this.logger.log(`${type} notification sent to user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to send ${type.toLowerCase()} notification to user ${userId}`, error);
    }
  }
}