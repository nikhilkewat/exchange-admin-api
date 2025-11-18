import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEmailTemplateDto, UpdateEmailTemplateDto, EmailTemplateDto } from '../dto/email-template.dto';
import { Prisma } from '@prisma/client';
import { SesEmailService } from '../../notifications/ses-email.service';

@Injectable()
export class EmailTemplateService {
  private readonly logger = new Logger(EmailTemplateService.name);

  constructor(
    private prisma: PrismaService,
    private sesEmailService: SesEmailService,
  ) {}

  /**
   * Create a new email template
   */
  async createEmailTemplate(createEmailTemplateDto: CreateEmailTemplateDto): Promise<EmailTemplateDto> {
    try {
      // Check if a template with the same name already exists
      const existingTemplate = await this.prisma.emailtemplate.findFirst({
        where: {
          name: createEmailTemplateDto.name,
          deleted_at: null,
        },
      });

      if (existingTemplate) {
        throw new BadRequestException('An email template with this name already exists');
      }

      // Create the email template
      const emailTemplate = await this.prisma.emailtemplate.create({
        data: {
          name: createEmailTemplateDto.name,
          subject: createEmailTemplateDto.subject,
          body: createEmailTemplateDto.body,
          description: createEmailTemplateDto.description,
        },
      });

      return this.mapToDto(emailTemplate);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('An email template with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Get all email templates with pagination
   */
  async getAllEmailTemplates(page: number = 1, limit: number = 10, search?: string): Promise<{
    data: EmailTemplateDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // If limit is 0, return all templates (no pagination)
    const shouldReturnAll = limit === 0;
    
    const skip = shouldReturnAll ? 0 : (page - 1) * limit;
    
    const where: Prisma.emailtemplateWhereInput = {
      deleted_at: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { subject: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    let emailTemplates, total;
    
    if (shouldReturnAll) {
      // When limit is 0, fetch all templates without pagination
      [emailTemplates, total] = await Promise.all([
        this.prisma.emailtemplate.findMany({
          where,
          orderBy: {
            created_at: 'desc',
          },
        }),
        this.prisma.emailtemplate.count({ where }),
      ]);
    } else {
      // Normal pagination
      [emailTemplates, total] = await Promise.all([
        this.prisma.emailtemplate.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: {
            created_at: 'desc',
          },
        }),
        this.prisma.emailtemplate.count({ where }),
      ]);
    }

    const data = emailTemplates.map(template => this.mapToDto(template));

    return {
      data,
      total,
      page: shouldReturnAll ? 1 : page,
      limit: shouldReturnAll ? total : limit,
      totalPages: shouldReturnAll ? 1 : Math.ceil(total / limit),
    };
  }

  /**
   * Get an email template by ID
   */
  async getEmailTemplateById(id: string): Promise<EmailTemplateDto> {
    const emailTemplate = await this.prisma.emailtemplate.findUnique({
      where: { id },
    });

    if (!emailTemplate || emailTemplate.deleted_at !== null) {
      throw new NotFoundException(`Email template with ID ${id} not found`);
    }

    return this.mapToDto(emailTemplate);
  }

  /**
   * Update an email template
   */
  async updateEmailTemplate(id: string, updateEmailTemplateDto: UpdateEmailTemplateDto): Promise<EmailTemplateDto> {
    try {
      // Check if template exists
      const existingTemplate = await this.prisma.emailtemplate.findUnique({
        where: { id },
      });

      if (!existingTemplate || existingTemplate.deleted_at !== null) {
        throw new NotFoundException(`Email template with ID ${id} not found`);
      }

      // Check if name is being updated and if it already exists
      if (updateEmailTemplateDto.name && updateEmailTemplateDto.name !== existingTemplate.name) {
        const duplicateTemplate = await this.prisma.emailtemplate.findFirst({
          where: {
            name: updateEmailTemplateDto.name,
            deleted_at: null,
            id: { not: id },
          },
        });

        if (duplicateTemplate) {
          throw new BadRequestException('An email template with this name already exists');
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (updateEmailTemplateDto.name !== undefined) updateData.name = updateEmailTemplateDto.name;
      if (updateEmailTemplateDto.subject !== undefined) updateData.subject = updateEmailTemplateDto.subject;
      if (updateEmailTemplateDto.body !== undefined) updateData.body = updateEmailTemplateDto.body;
      if (updateEmailTemplateDto.description !== undefined) updateData.description = updateEmailTemplateDto.description;

      // Update the email template
      const updatedTemplate = await this.prisma.emailtemplate.update({
        where: { id },
        data: {
          ...updateData,
          updated_at: new Date(),
        },
      });

      return this.mapToDto(updatedTemplate);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('An email template with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Delete an email template
   */
  async deleteEmailTemplate(id: string): Promise<void> {
    // Check if template exists
    const existingTemplate = await this.prisma.emailtemplate.findUnique({
      where: { id },
    });

    if (!existingTemplate || existingTemplate.deleted_at !== null) {
      throw new NotFoundException(`Email template with ID ${id} not found`);
    }

    // Soft delete the email template
    await this.prisma.emailtemplate.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }

  /**
   * Send an email using a template
   * @param templateId The ID of the email template to use
   * @param to Recipient email address
   * @param templateData Data to replace in template placeholders
   * @param from Sender email address (optional)
   */
  async sendEmailUsingTemplate(
    templateId: string,
    to: string,
    templateData: Record<string, string>,
    from?: string,
  ): Promise<boolean> {
    try {
      // Get the email template
      const template = await this.getEmailTemplateById(templateId);
      
      // Replace placeholders in the template with actual data
      let emailBody = template.body;
      let emailSubject = template.subject;
      
      for (const [key, value] of Object.entries(templateData)) {
        const placeholder = `{{${key}}}`;
        emailBody = emailBody.replace(new RegExp(placeholder, 'g'), value);
        emailSubject = emailSubject.replace(new RegExp(placeholder, 'g'), value);
      }
      
      // Send the email using SES
      const result = await this.sesEmailService.sendEmail(
        to,
        emailSubject,
        emailBody,
        from,
      );
      
      if (result) {
        this.logger.log(`Email sent successfully using template ${templateId} to ${to}`);
      } else {
        this.logger.error(`Failed to send email using template ${templateId} to ${to}`);
      }
      
      return result;
    } catch (error) {
      this.logger.error(`Failed to send email using template ${templateId} to ${to}`, error);
      return false;
    }
  }

  /**
   * Map Prisma emailtemplate model to EmailTemplateDto
   */
  private mapToDto(emailTemplate: any): EmailTemplateDto {
    return {
      id: emailTemplate.id,
      name: emailTemplate.name,
      subject: emailTemplate.subject,
      body: emailTemplate.body,
      description: emailTemplate.description,
      created_at: emailTemplate.created_at,
      updated_at: emailTemplate.updated_at,
      deleted_at: emailTemplate.deleted_at,
    };
  }
}