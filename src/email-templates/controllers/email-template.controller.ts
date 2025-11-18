import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { EmailTemplateService } from '../services/email-template.service';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
  EmailTemplateDto,
} from '../dto/email-template.dto';

class SendEmailDto {
  to: string;
  templateData: Record<string, string>;
  from?: string;
}

@ApiTags('Email Templates')
@Controller('email-templates')
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class EmailTemplateController {
  constructor(private readonly emailTemplateService: EmailTemplateService) {}

  @Post()
  @Permissions([{ page: 'email-templates', action: 'canadd' }])
  @ApiOperation({
    summary: 'Create a new email template',
    description: 'Create a new email template with its details',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Email template created successfully',
    type: EmailTemplateDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or template name already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async createEmailTemplate(
    @Body() createEmailTemplateDto: CreateEmailTemplateDto,
  ): Promise<EmailTemplateDto> {
    return this.emailTemplateService.createEmailTemplate(createEmailTemplateDto);
  }

  @Get()
  @Permissions([{ page: 'email-templates', action: 'canview' }])
  @ApiOperation({
    summary: 'Get all email templates',
    description: 'Retrieve a paginated list of all email templates. Pass limit=0 to retrieve all templates without pagination.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10, pass 0 to get all templates without pagination)',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by template name or subject',
    example: 'Welcome',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Email templates retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/EmailTemplateDto',
          },
        },
        total: { type: 'number', example: 100 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 10 },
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
  async getAllEmailTemplates(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ): Promise<any> {
    return this.emailTemplateService.getAllEmailTemplates(page, limit, search);
  }

  @Get(':id')
  @Permissions([{ page: 'email-templates', action: 'canview' }])
  @ApiOperation({
    summary: 'Get email template by ID',
    description: 'Retrieve detailed information about a specific email template by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Email template UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Email template retrieved successfully',
    type: EmailTemplateDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Email template not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async getEmailTemplateById(@Param('id') id: string): Promise<EmailTemplateDto> {
    return this.emailTemplateService.getEmailTemplateById(id);
  }

  @Patch(':id')
  @Permissions([{ page: 'email-templates', action: 'canupdate' }])
  @ApiOperation({
    summary: 'Update email template',
    description: 'Update an existing email template by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Email template UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Email template updated successfully',
    type: EmailTemplateDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Email template not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or template name already exists',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async updateEmailTemplate(
    @Param('id') id: string,
    @Body() updateEmailTemplateDto: UpdateEmailTemplateDto,
  ): Promise<EmailTemplateDto> {
    return this.emailTemplateService.updateEmailTemplate(id, updateEmailTemplateDto);
  }

  @Delete(':id')
  @Permissions([{ page: 'email-templates', action: 'candelete' }])
  @ApiOperation({
    summary: 'Delete email template',
    description: 'Soft delete an email template by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Email template UUID',
    example: 'uuid-v4-string',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Email template deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Email template not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - invalid or missing JWT token',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - insufficient permissions',
  })
  async deleteEmailTemplate(@Param('id') id: string): Promise<void> {
    return this.emailTemplateService.deleteEmailTemplate(id);
  }

  @Post(':id/send')
  @Permissions([{ page: 'email-templates', action: 'canadd' }])
  @ApiOperation({
    summary: 'Send email using template',
    description: 'Send an email using the specified template ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Email template UUID',
    example: 'uuid-v4-string',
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
    status: HttpStatus.NOT_FOUND,
    description: 'Email template not found',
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
  async sendEmailUsingTemplate(
    @Param('id') id: string,
    @Body() sendEmailDto: SendEmailDto,
  ): Promise<{ success: boolean }> {
    const result = await this.emailTemplateService.sendEmailUsingTemplate(
      id,
      sendEmailDto.to,
      sendEmailDto.templateData,
      sendEmailDto.from,
    );
    return { success: result };
  }
}