import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsUUID,
  IsNumber,
  IsArray,
  ValidateNested,
  IsIn,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

// ================ USER MANAGEMENT DTOs ================

/**
 * DTO for pagination parameters with support for limit=0 (get all users)
 */
export class UserPaginationDto {
  @ApiPropertyOptional({
    example: 1,
    description: 'Page number (ignored when limit=0)',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Items per page. Use 0 to get ALL users without pagination.',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 'createdAt',
    description: 'Field to sort by',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    example: 'desc',
    description: 'Sort order',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

/**
 * DTO for user response data - Enhanced for User List & Search
 */
export class UserManagementResponseDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User unique identifier',
  })
  id: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'User email address',
  })
  email: string;

  @ApiProperty({ example: 'John', description: 'User first name' })
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'User last name' })
  lastName?: string;

  @ApiProperty({ example: '+1234567890', description: 'User phone number' })
  phone?: string;

  @ApiProperty({ example: 'United States', description: 'User country' })
  country?: string;

  @ApiProperty({ example: 'New York', description: 'User city' })
  city?: string;

  @ApiProperty({
    example: false,
    description: 'Whether user account is blocked',
  })
  isBlocked: boolean;

  @ApiProperty({
    example: false,
    description: 'Whether user account is disabled',
  })
  isDisabledAccount: boolean;

  @ApiProperty({
    example: 'APPROVED',
    description: 'User verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  isVerified: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'User registration date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Last profile update',
  })
  updatedAt?: Date;

  @ApiProperty({
    example: '2025-01-15T10:30:00.000Z',
    description: 'KYC document submission date',
  })
  docSubmissionDate: Date;

  @ApiProperty({
    example: 5,
    description: 'Days since KYC submission (only for pending KYC)',
  })
  kycPendingDays?: number;

  @ApiProperty({
    example: ['USER', 'CONTENT_MANAGER'],
    description: 'User assigned roles',
    type: [String],
  })
  roles: string[];

  @ApiProperty({
    example: 5,
    description: 'Total number of roles assigned to user',
  })
  roleCount?: number;

  // Additional fields for User List & Search
  @ApiProperty({
    example: 'Active',
    description: 'Account status (Active/Suspended)',
    enum: ['Active', 'Suspended'],
  })
  accountStatus: string;

  // New fields - all related columns except excluded ones
  @ApiPropertyOptional({
    example: 'google',
    description: 'Authentication provider',
  })
  provider?: string;

  @ApiPropertyOptional({
    example: '123456789',
    description: 'Provider ID',
  })
  providerId?: string;

  @ApiPropertyOptional({
    example: 'REF123456',
    description: 'User referral code',
  })
  referralCode?: string;

  @ApiPropertyOptional({
    example: '1990-01-01',
    description: 'User date of birth',
  })
  dateOfBirth?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether user accepted terms',
  })
  acceptedTerms?: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether MFA is enabled',
  })
  mfaEnabled?: boolean;

  @ApiPropertyOptional({
    example: 'secret123',
    description: 'MFA secret',
  })
  mfaSecret?: string;

  @ApiPropertyOptional({
    example: 'id_proof_back_url',
    description: 'ID proof back document URL',
  })
  idProofBack?: string;

  @ApiPropertyOptional({
    example: 'id_proof_front_url',
    description: 'ID proof front document URL',
  })
  idProofFront?: string;

  @ApiPropertyOptional({
    example: 'profile_picture_url',
    description: 'Profile picture URL',
  })
  profilePicture?: string;

  @ApiPropertyOptional({
    example: 'selfie_picture_url',
    description: 'Selfie picture URL',
  })
  selfiePicture?: string;

  @ApiPropertyOptional({
    example: '123456',
    description: 'User PIN code',
  })
  pinCode?: string;

  @ApiPropertyOptional({
    example: 'PASSPORT',
    description: 'Document type',
  })
  docType?: string;

  @ApiPropertyOptional({
    example: 'Document does not meet requirements',
    description: 'Rejection reason for KYC',
  })
  rejectionReason?: string;

  @ApiPropertyOptional({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Date when account was disabled',
  })
  disabledAccountAt?: Date;

  @ApiPropertyOptional({
    example: 10000,
    description: 'Fiat deposit and withdrawal limits',
  })
  fiat_deposit_withdrawl_limits?: number;

  @ApiPropertyOptional({
    example: 5000,
    description: 'Deposit limit',
  })
  deposit_limit?: number;

  @ApiPropertyOptional({
    example: 5000,
    description: 'Withdrawal limit',
  })
  withdraw_limit?: number;

  @ApiPropertyOptional({
    example: 2000,
    description: 'P2P transaction limit',
  })
  p2p_transaction_limit?: number;

  // User settings properties
  @ApiPropertyOptional({
    example: false,
    description: 'Whether user account is suspended',
  })
  issuspended?: boolean;

  @ApiPropertyOptional({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Date when account was suspended',
  })
  suspendeddate?: Date;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether user account is banned',
  })
  isbanned?: boolean;

  @ApiPropertyOptional({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Date when account was banned',
  })
  banneddate?: Date;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether user withdrawals are frozen',
  })
  iswithdrawlfreezed?: boolean;

  @ApiPropertyOptional({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Date when withdrawals were frozen',
  })
  withdrawlfreezedate?: Date;

  @ApiPropertyOptional({
    example: 0,
    description: 'User fee tier',
  })
  userfeetier?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether email authentication is enabled',
  })
  isemailauthenabled?: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether phone authentication is enabled',
  })
  isphoneauthenabled?: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether email OTP is enabled',
  })
  isemailotpenabled?: boolean;

  // Two-factor authentication properties
  @ApiPropertyOptional({
    example: 'totp',
    description: 'Two-factor authentication type',
  })
  twoFactorAuthType?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether two-factor authentication is enabled',
  })
  twoFactorAuthEnabled?: boolean;

  @ApiPropertyOptional({
    example: 'ABC123DEF456',
    description: 'Two-factor authentication secret',
  })
  twoFactorAuthSecret?: string;

  @ApiPropertyOptional({
    example: '["code1", "code2", "code3"]',
    description: 'Two-factor authentication backup codes',
  })
  twoFactorAuthBackupCodes?: string[];

  // Tier information
  @ApiPropertyOptional({
    example: { id: 'tier-id', name: 'Silver', maker_fees: 0.1, taker_fees: 0.2 },
    description: 'User tier information',
  })
  tier?: {
    id: string;
    name: string;
    maker_fees: number;
    taker_fees: number;
  };
}

/**
 * DTO for user filtering and search - Enhanced for User List & Search
 */
export class UserFilterDto {
  @ApiPropertyOptional({
    example: 'john@example.com',
    description: 'Filter by email (partial match)',
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({
    example: 'John',
    description: 'Filter by first name (partial match)',
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({
    example: 'Doe',
    description: 'Filter by last name (partial match)',
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    description: 'Filter by phone number (partial match)',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Filter by blocked status',
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isBlocked?: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Filter by disabled status',
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isDisabledAccount?: boolean;

  @ApiPropertyOptional({
    example: 'APPROVED',
    description: 'Filter by verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  @IsOptional()
  @IsEnum(['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'])
  isVerified?: string;

  @ApiPropertyOptional({ example: 'USER', description: 'Filter by role name' })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiPropertyOptional({
    example: '2025-01-01',
    description: 'Filter users created after this date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  createdAfter?: string;

  @ApiPropertyOptional({
    example: '2025-12-31',
    description: 'Filter users created before this date (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  createdBefore?: string;

  // Additional filters for User List & Search
  @ApiPropertyOptional({
    example: 'Active',
    description: 'Filter by account status',
    enum: ['Active', 'Suspended'],
  })
  @IsOptional()
  @IsEnum(['Active', 'Suspended'])
  accountStatus?: string;

  @ApiPropertyOptional({
    example: 'John',
    description: 'Search by username (matches first name or last name)',
  })
  @IsOptional()
  @IsString()
  username?: string;
}

/**
 * DTO for updating user KYC status
 */
export class UpdateKycStatusDto {
  @ApiProperty({
    example: 'APPROVED',
    description: 'New KYC verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  @IsEnum(['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'])
  @IsNotEmpty()
  kycStatus: string;

  @ApiProperty({
    example: 10000,
    description: 'Fiat deposit and withdrawal limits',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  fiat_deposit_withdrawl_limits?: number;

  @ApiProperty({
    example: 5000,
    description: 'Deposit limit',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  deposit_limit?: number;

  @ApiProperty({
    example: 5000,
    description: 'Withdrawal limit',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  withdraw_limit?: number;

  @ApiProperty({
    example: 2000,
    description: 'P2P transaction limit',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  p2p_transaction_limit?: number;
}

// ================ USER DETAIL DTOs ================

/**
 * DTO for user profile information
 */
export class UserProfileDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User unique identifier',
  })
  id: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'User email address',
  })
  email: string;

  @ApiProperty({ example: 'John', description: 'User first name' })
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'User last name' })
  lastName?: string;

  @ApiProperty({ example: '+1234567890', description: 'User phone number' })
  phone?: string;

  @ApiProperty({ example: 'United States', description: 'User country' })
  country?: string;

  @ApiProperty({ example: 'New York', description: 'User city' })
  city?: string;

  @ApiProperty({ example: '192.168.1.100', description: 'User IP address' })
  ipAddress?: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'User registration date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Last profile update',
  })
  updatedAt?: Date;

  @ApiProperty({
    example: '2025-01-15T10:30:00.000Z',
    description: 'KYC document submission date',
  })
  docSubmissionDate: Date;

  @ApiProperty({
    example: 'APPROVED',
    description: 'User verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  isVerified: string;
}

/**
 * DTO for user wallet information
 */
export class UserWalletDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Wallet unique identifier',
  })
  id: string;

  @ApiProperty({ example: 'Bitcoin', description: 'Cryptocurrency name' })
  cryptoName: string;

  @ApiProperty({ example: 'BTC', description: 'Cryptocurrency symbol' })
  cryptoSymbol: string;

  @ApiProperty({ example: '0.5', description: 'Wallet balance' })
  balance: string;

  @ApiProperty({
    example: '25000.00',
    description: 'USD equivalent of balance',
  })
  usdValue: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Last update date',
  })
  updatedAt: Date;
}

/**
 * DTO for complete user wallet information including all database fields
 */
export class UserWalletFullDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Wallet unique identifier',
  })
  id: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID associated with this wallet',
  })
  userId: string;

  @ApiProperty({
    example: 'USD',
    description: 'Currency of the wallet',
  })
  currency: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Wallet creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Last update date',
  })
  updatedAt: Date;

  @ApiProperty({
    example: null,
    description: 'Deletion date (null if not deleted)',
    nullable: true,
  })
  deletedAt: Date | null;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Coin ID associated with this wallet',
  })
  coinId: string;

  @ApiProperty({
    example: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    description: 'Wallet address',
    nullable: true,
  })
  address: string | null;

  @ApiProperty({
    example: 'asset-id-string',
    description: 'Asset ID',
    nullable: true,
  })
  assetId: string | null;

  @ApiProperty({
    example: 'HOT',
    description: 'Wallet kind',
    enum: ['HOT', 'COLD', 'WARM'],
  })
  kind: string;

  @ApiProperty({
    example: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    description: 'Legacy wallet address',
    nullable: true,
  })
  legacyAddress: string | null;

  @ApiProperty({
    example: '0.50000000',
    description: 'Maximum balance in the wallet',
  })
  maxBalance: string;

  @ApiProperty({
    example: '{}',
    description: 'Wallet settings in JSON format',
    nullable: true,
  })
  settings: any | null;

  @ApiProperty({
    example: 'ACTIVE',
    description: 'Wallet status',
    enum: ['ACTIVE', 'DISABLED'],
  })
  status: string;

  @ApiProperty({
    example: 'tag-string',
    description: 'Wallet tag',
    nullable: true,
  })
  tag: string | null;

  @ApiProperty({
    example: 'vault-id-string',
    description: 'Vault ID',
    nullable: true,
  })
  vaultId: string | null;

  @ApiProperty({
    example: 'type-string',
    description: 'Wallet type',
    nullable: true,
  })
  type: string | null;

  @ApiProperty({
    example: 'chain-id-string',
    description: 'Chain ID',
    nullable: true,
  })
  chainId: string | null;

  @ApiProperty({
    example: 'contract-address-string',
    description: 'Contract address',
    nullable: true,
  })
  contractAddress: string | null;

  @ApiProperty({ example: 'Bitcoin', description: 'Cryptocurrency name' })
  cryptoName: string;

  @ApiProperty({ example: 'BTC', description: 'Cryptocurrency symbol' })
  cryptoSymbol: string;

  @ApiProperty({ example: '0.5', description: 'Wallet balance' })
  balance: string;

  @ApiProperty({
    example: '25000.00',
    description: 'USD equivalent of balance',
  })
  usdValue: string;
}

/**
 * DTO for user trade history
 */
export class UserTradeHistoryDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Trade unique identifier',
  })
  id: string;

  @ApiProperty({ example: 'BTC', description: 'Base cryptocurrency symbol' })
  baseSymbol: string;

  @ApiProperty({ example: 'USD', description: 'Quote cryptocurrency symbol' })
  quoteSymbol: string;

  @ApiProperty({
    example: 'BUY',
    description: 'Trade type',
    enum: ['BUY', 'SELL'],
  })
  type: string;

  @ApiProperty({ example: '0.1', description: 'Amount traded' })
  amount: string;

  @ApiProperty({ example: '50000.00', description: 'Price per unit' })
  price: string;

  @ApiProperty({ example: '5000.00', description: 'Total value in USD' })
  totalValue: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Trade execution date',
  })
  executedAt: Date;
}

/**
 * DTO for user order history
 */
export class UserOrderHistoryDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Order unique identifier',
  })
  id: string;

  @ApiProperty({ example: 'BTC', description: 'Base cryptocurrency symbol' })
  baseSymbol: string;

  @ApiProperty({ example: 'USD', description: 'Quote cryptocurrency symbol' })
  quoteSymbol: string;

  @ApiProperty({
    example: 'LIMIT',
    description: 'Order type',
    enum: ['MARKET', 'LIMIT', 'STOP_LIMIT'],
  })
  type: string;

  @ApiProperty({
    example: 'BUY',
    description: 'Order side',
    enum: ['BUY', 'SELL'],
  })
  side: string;

  @ApiProperty({ example: '0.1', description: 'Order amount' })
  amount: string;

  @ApiProperty({ example: '50000.00', description: 'Order price' })
  price: string;

  @ApiProperty({
    example: 'PENDING',
    description: 'Order status',
    enum: ['PENDING', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED'],
  })
  status: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Order creation date',
  })
  createdAt: Date;
}

/**
 * DTO for user deposit history
 */
export class UserDepositHistoryDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Deposit unique identifier',
  })
  id: string;

  @ApiProperty({ example: 'BTC', description: 'Cryptocurrency symbol' })
  cryptoSymbol: string;

  @ApiProperty({ example: '0.5', description: 'Deposit amount' })
  amount: string;

  @ApiProperty({
    example: 'COMPLETED',
    description: 'Deposit status',
    enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
  })
  status: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Deposit creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T11:30:00.000Z',
    description: 'Deposit completion date',
  })
  completedAt?: Date;

  @ApiProperty({
    example: 'a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Transaction hash',
  })
  transactionHash?: string;

  @ApiProperty({
    example: 'https://blockstream.info/tx/a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Full URL to view transaction on blockchain explorer',
  })
  transactionExplorerUrl?: string;
}

/**
 * DTO for user withdrawal history
 */
export class UserWithdrawalHistoryDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Withdrawal unique identifier',
  })
  id: string;

  @ApiProperty({ example: 'BTC', description: 'Cryptocurrency symbol' })
  cryptoSymbol: string;

  @ApiProperty({ example: '0.5', description: 'Withdrawal amount' })
  amount: string;

  @ApiProperty({
    example: 'COMPLETED',
    description: 'Withdrawal status',
    enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
  })
  status: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Withdrawal creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T11:30:00.000Z',
    description: 'Withdrawal completion date',
  })
  completedAt?: Date;

  @ApiProperty({
    example: 'a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Transaction hash',
  })
  transactionHash?: string;

  @ApiProperty({
    example: 'https://blockstream.info/tx/a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    description: 'Full URL to view transaction on blockchain explorer',
  })
  transactionExplorerUrl?: string;
}

/**
 * DTO for user activity log
 */
export class UserActivityDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Activity unique identifier',
  })
  id: string;

  @ApiProperty({
    example: 'LOGIN',
    description: 'Activity type',
    enum: [
      'LOGIN',
      'PASSWORD_CHANGE',
      'TWO_FACTOR_ENABLE',
      'TWO_FACTOR_DISABLE',
      'PROFILE_UPDATE',
    ],
  })
  type: string;

  @ApiProperty({
    example: '192.168.1.100',
    description: 'IP address of the activity',
  })
  ipAddress?: string;

  @ApiProperty({
    example: 'User logged in successfully',
    description: 'Activity description',
  })
  description: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Activity timestamp',
  })
  timestamp: Date;
}

// ================ USER ACTION PANEL DTOs ================

/**
 * DTO for user action requests
 */
export class UserActionDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User unique identifier',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    example: 'suspend_account',
    description: 'Action to perform',
    enum: [
      'suspend_account',
      'ban_account',
      'freeze_withdrawals',
      'reset_2fa',
      'trigger_password_reset',
      'edit_fee_tier',
      'assign_role',
      'remove_role',
    ],
  })
  @IsIn([
    'suspend_account',
    'ban_account',
    'freeze_withdrawals',
    'reset_2fa',
    'trigger_password_reset',
    'edit_fee_tier',
    'assign_role',
    'remove_role',
  ])
  @IsNotEmpty()
  action: string;

  @ApiPropertyOptional({
    example: 'VIP',
    description: 'Fee tier (required for edit_fee_tier action)',
  })
  @IsOptional()
  @IsString()
  feeTier?: string;

  @ApiPropertyOptional({
    example: 'ADMIN',
    description: 'Role name to assign (required for assign_role action)',
  })
  @IsOptional()
  @IsString()
  roleName?: string;
}

/**
 * DTO for user action responses
 */
export class UserActionResponseDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User unique identifier',
  })
  userId: string;

  @ApiProperty({ example: 'suspend_account', description: 'Action performed' })
  action: string;

  @ApiProperty({
    example: 'success',
    description: 'Result of the action',
    enum: ['success', 'failed'],
  })
  result: string;

  @ApiProperty({
    example: 'Account suspended successfully',
    description: 'Message describing the result',
  })
  message: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Timestamp of the action',
  })
  timestamp: Date;
}

/**
 * DTO for user summary statistics
 */
export class UserSummaryDto {
  @ApiProperty({ example: 150, description: 'Total number of users' })
  totalUsers: number;

  @ApiProperty({ example: 25, description: 'Number of new users in the last 24 hours' })
  newUsers24h: number;

  @ApiProperty({ example: 12, description: 'Number of users with pending KYC' })
  pendingKyc: number;

  @ApiProperty({ example: 5, description: 'Number of banned users' })
  bannedUsers: number;

  @ApiProperty({ example: 8, description: 'Number of users with form pending' })
  formPending: number;
}

/**
 * DTO for paginated user management response with summary
 */
export class PaginatedUserManagementResponseDto {
  @ApiProperty({ description: 'Array of users' })
  data: UserManagementResponseDto[];

  @ApiProperty({ example: 100, description: 'Total number of users matching filters' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 10, description: 'Number of items per page' })
  limit: number;

  @ApiProperty({ example: 10, description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ example: true, description: 'Whether there is a next page' })
  hasNext: boolean;

  @ApiProperty({ example: false, description: 'Whether there is a previous page' })
  hasPrev: boolean;

  @ApiProperty({ description: 'User summary statistics' })
  summary: UserSummaryDto;
}
