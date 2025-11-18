import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsEmail } from 'class-validator';

export class CreateEmailTemplateDto {
  @ApiProperty({
    example: 'Welcome Email',
    description: 'Name of the email template',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Welcome to our platform!',
    description: 'Subject of the email',
  })
  @IsNotEmpty()
  @IsString()
  subject: string;

  @ApiProperty({
    example: '<h1>Welcome {{userName}}!</h1><p>Thank you for joining us.</p>',
    description: 'Body content of the email template',
  })
  @IsNotEmpty()
  @IsString()
  body: string;

  @ApiPropertyOptional({
    example: 'Template for welcoming new users',
    description: 'Description of the email template',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateEmailTemplateDto {
  @ApiPropertyOptional({
    example: 'Welcome Email Updated',
    description: 'Name of the email template',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'Welcome to our updated platform!',
    description: 'Subject of the email',
  })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({
    example: '<h1>Welcome {{userName}}!</h1><p>Thank you for joining our updated platform.</p>',
    description: 'Body content of the email template',
  })
  @IsOptional()
  @IsString()
  body?: string;

  @ApiPropertyOptional({
    example: 'Updated template for welcoming new users',
    description: 'Description of the email template',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class SendEmailDto {
  @ApiProperty({
    example: 'recipient@example.com',
    description: 'Recipient email address',
  })
  @IsEmail()
  to: string;

  @ApiProperty({
    example: { userName: 'John Doe', accountType: 'Premium' },
    description: 'Data to replace in template placeholders',
  })
  templateData: Record<string, string>;

  @ApiPropertyOptional({
    example: 'sender@example.com',
    description: 'Sender email address (must be verified in SES)',
  })
  @IsOptional()
  @IsEmail()
  from?: string;
}

export class EmailTemplateDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique identifier of the email template',
  })
  id: string;

  @ApiProperty({
    example: 'Welcome Email',
    description: 'Name of the email template',
  })
  name: string;

  @ApiProperty({
    example: 'Welcome to our platform!',
    description: 'Subject of the email',
  })
  subject: string;

  @ApiProperty({
    example: '<h1>Welcome {{userName}}!</h1><p>Thank you for joining us.</p>',
    description: 'Body content of the email template',
  })
  body: string;

  @ApiPropertyOptional({
    example: 'Template for welcoming new users',
    description: 'Description of the email template',
  })
  description?: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Creation timestamp',
  })
  created_at: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Last update timestamp',
  })
  updated_at?: Date;

  @ApiPropertyOptional({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Deletion timestamp',
  })
  deleted_at?: Date;
}