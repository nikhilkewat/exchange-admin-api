import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsUUID,
  IsNumber,
  IsArray,
  ValidateNested,
  IsIn,
  IsNotEmpty,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Express } from 'express';

// Enums for ticket properties
export enum TicketStatus {
  OPEN = 'Open',
  PENDING = 'Pending',
  RESOLVED = 'Resolved',
  CLOSED = 'Closed',
}

export enum TicketPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum TicketMessageType {
  USER = 'User',
  AGENT = 'Agent',
  INTERNAL_NOTE = 'InternalNote',
}

// DTOs for Ticket Queue (List View)
export class TicketQueueItemDto {
  @ApiProperty({
    example: 'TKT-000001',
    description: 'Unique ticket identifier',
  })
  uid: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID who submitted the ticket',
  })
  userId: string;

  @ApiProperty({
    example: 'User cannot access their account',
    description: 'Ticket subject/title',
  })
  subject: string;

  @ApiProperty({
    example: TicketStatus.OPEN,
    description: 'Current status of the ticket',
    enum: TicketStatus,
  })
  status: TicketStatus;

  @ApiProperty({
    example: TicketPriority.HIGH,
    description: 'Priority level of the ticket',
    enum: TicketPriority,
  })
  priority: TicketPriority;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'ID of the agent assigned to the ticket',
  })
  assignedTo?: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Ticket creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Last update date',
  })
  updatedAt: Date;
}

export class TicketQueueFilterDto {
  @ApiPropertyOptional({
    example: TicketStatus.OPEN,
    description: 'Filter by ticket status',
    enum: TicketStatus,
  })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiPropertyOptional({
    example: TicketPriority.HIGH,
    description: 'Filter by ticket priority',
    enum: TicketPriority,
  })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'Filter by assigned agent ID',
  })
  @IsOptional()
  @IsUUID()
  assignedTo?: string;

  @ApiPropertyOptional({
    example: 'account access',
    description: 'Filter by subject or content (partial match)',
  })
  @IsOptional()
  @IsString()
  search?: string;
}

// DTOs for Ticket Detail View
export class TicketDetailDto {
  @ApiProperty({
    example: 'TKT-000001',
    description: 'Unique ticket identifier',
  })
  uid: string;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID who submitted the ticket',
  })
  userId: string;

  @ApiProperty({
    example: 'User cannot access their account',
    description: 'Ticket subject/title',
  })
  subject: string;

  @ApiProperty({
    example: TicketStatus.OPEN,
    description: 'Current status of the ticket',
    enum: TicketStatus,
  })
  status: TicketStatus;

  @ApiProperty({
    example: TicketPriority.HIGH,
    description: 'Priority level of the ticket',
    enum: TicketPriority,
  })
  priority: TicketPriority;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'ID of the agent assigned to the ticket',
  })
  assignedTo?: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Ticket creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Last update date',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T20:00:00.000Z',
    description: 'Resolution date',
  })
  resolvedAt?: Date;
}

export class TicketMessageDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique message identifier',
  })
  id: string;

  @ApiProperty({
    example: TicketMessageType.USER,
    description: 'Type of message',
    enum: TicketMessageType,
  })
  messageType: TicketMessageType;

  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'ID of the sender',
  })
  senderId: string;

  @ApiProperty({
    example: 'I cannot access my account. Please help!',
    description: 'Message content',
  })
  content: string;

  @ApiProperty({
    example: true,
    description: 'Whether this is an internal note visible only to admins',
  })
  isInternal: boolean;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Message creation date',
  })
  createdAt: Date;
}

// DTOs for User Context Panel
export class TicketUserContextDto {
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

  @ApiProperty({
    example: 'APPROVED',
    description: 'User KYC verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  kycStatus: string;

  @ApiProperty({
    example: 'Active',
    description: 'User account status',
    enum: ['Active', 'Suspended', 'Banned'],
  })
  accountStatus: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'User registration date',
  })
  createdAt: Date;
}

export class TicketUserActivitySummaryDto {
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
      'TRADE',
      'DEPOSIT',
      'WITHDRAWAL',
    ],
  })
  type: string;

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

// DTOs for Ticket Properties Panel
export class UpdateTicketStatusDto {
  @ApiProperty({
    example: TicketStatus.RESOLVED,
    description: 'New ticket status',
    enum: TicketStatus,
  })
  @IsEnum(TicketStatus)
  @IsNotEmpty()
  status: TicketStatus;
}

export class UpdateTicketPriorityDto {
  @ApiProperty({
    example: TicketPriority.HIGH,
    description: 'New ticket priority',
    enum: TicketPriority,
  })
  @IsEnum(TicketPriority)
  @IsNotEmpty()
  priority: TicketPriority;
}

export class AssignTicketDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'ID of the agent to assign the ticket to',
  })
  @IsUUID()
  @IsNotEmpty()
  assignedTo: string;
}

export class AddInternalNoteDto {
  @ApiProperty({
    example: 'Contacted user. Waiting for additional information.',
    description: 'Internal note content',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class TicketPropertyUpdateDto {
  @ApiPropertyOptional({
    example: TicketStatus.RESOLVED,
    description: 'New ticket status',
    enum: TicketStatus,
  })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiPropertyOptional({
    example: TicketPriority.HIGH,
    description: 'New ticket priority',
    enum: TicketPriority,
  })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiPropertyOptional({
    example: 'uuid-v4-string',
    description: 'ID of the agent to assign the ticket to',
  })
  @IsOptional()
  @IsUUID()
  assignedTo?: string;
}

// DTOs for Creating Tickets with Messages and Attachments
export class CreateTicketDto {
  @ApiProperty({
    example: 'User cannot access their account',
    description: 'Ticket subject/title',
  })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({
    example: 'I am having trouble accessing my account. Please help!',
    description: 'Initial message content',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    example: TicketPriority.HIGH,
    description: 'Priority level of the ticket',
    enum: TicketPriority,
  })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiPropertyOptional({
    description: 'File attachments for the ticket',
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  attachments?: any[];
}

// DTOs for Macros/Canned Responses
export class TicketMacroDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique macro identifier',
  })
  id: string;

  @ApiProperty({
    example: 'Account Access Issue',
    description: 'Macro name/title',
  })
  name: string;

  @ApiProperty({
    example: 'Thank you for contacting support. To help you with your account access issue, I need some additional information...',
    description: 'Macro content',
  })
  content: string;

  @ApiPropertyOptional({
    example: 'Account',
    description: 'Macro category',
  })
  category?: string;

  @ApiProperty({
    example: true,
    description: 'Whether the macro is active',
  })
  isActive: boolean;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Macro creation date',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-01-16T15:45:00.000Z',
    description: 'Last update date',
  })
  updatedAt: Date;
}

export class CreateTicketMacroDto {
  @ApiProperty({
    example: 'Account Access Issue',
    description: 'Macro name/title',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'Thank you for contacting support. To help you with your account access issue, I need some additional information...',
    description: 'Macro content',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    example: 'Account',
    description: 'Macro category',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    example: true,
    description: 'Whether the macro is active',
  })
  @IsBoolean()
  isActive: boolean = true;
}

export class UpdateTicketMacroDto {
  @ApiPropertyOptional({
    example: 'Account Access Issue',
    description: 'Macro name/title',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'Thank you for contacting support. To help you with your account access issue, I need some additional information...',
    description: 'Macro content',
  })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({
    example: 'Account',
    description: 'Macro category',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the macro is active',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}