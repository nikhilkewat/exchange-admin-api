import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export enum WithdrawalApprovalAction {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
}

export class WithdrawalApprovalDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'The ID of the withdrawal to approve or reject',
  })
  @IsUUID()
  @IsNotEmpty()
  withdrawalId: string;

  @ApiProperty({
    example: 'APPROVE',
    description: 'The action to take on the withdrawal',
    enum: WithdrawalApprovalAction,
  })
  @IsEnum(WithdrawalApprovalAction)
  @IsNotEmpty()
  action: WithdrawalApprovalAction;

  @ApiProperty({
    example: 'Withdrawal approved after manual review',
    description: 'Optional comment explaining the decision',
    required: false,
  })
  @IsString()
  comment?: string;
}

export class PendingWithdrawalDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'The unique identifier of the withdrawal',
  })
  id: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'The ID of the user making the withdrawal',
  })
  userId: string;

  @ApiProperty({
    example: 'BTC',
    description: 'The cryptocurrency symbol being withdrawn',
  })
  asset: string;

  @ApiProperty({
    example: 0.5,
    description: 'The amount being withdrawn',
  })
  amount: number;

  @ApiProperty({
    example: 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq',
    description: 'The destination address for the withdrawal',
  })
  destinationAddress: string;

  @ApiProperty({
    example: 'High-value transaction requiring manual review',
    description: 'Reason why this withdrawal is pending approval',
  })
  reason: string;

  @ApiProperty({
    example: '2025-01-15T10:30:00.000Z',
    description: 'When the withdrawal was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: 'VERIFIED',
    description: 'The risk level of the user',
  })
  userRiskLevel: string;

  @ApiProperty({
    example: 10000,
    description: 'The USD value of the withdrawal',
  })
  usdValue: number;
}