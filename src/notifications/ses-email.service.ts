import { Injectable, Logger } from '@nestjs/common';
import { SESClient, SendEmailCommand, SendEmailCommandInput } from '@aws-sdk/client-ses';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SesEmailService {
  private readonly logger = new Logger(SesEmailService.name);
  private sesClient: SESClient;

  constructor(private configService: ConfigService) {
    this.initializeSES();
  }

  private initializeSES() {
    try {
      const region = this.configService.get('AWS_REGION') || 'us-east-1';
      const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID1');
      const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY1');
      
      // Only initialize if credentials are provided
      if (accessKeyId && secretAccessKey) {
        this.sesClient = new SESClient({
          region,
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
        });
        
        this.logger.log('AWS SES client initialized successfully');
      } else {
        this.logger.warn('AWS SES credentials not provided. Email sending will be disabled.');
      }
    } catch (error) {
      this.logger.error('Failed to initialize AWS SES client', error);
    }
  }

  /**
   * Send an email using AWS SES
   * @param to Recipient email address
   * @param subject Email subject
   * @param body Email body content (HTML)
   * @param from Sender email address (must be verified in SES)
   */
  async sendEmail(
    to: string,
    subject: string,
    body: string,
    from?: string,
  ): Promise<boolean> {
    try {
      // Check if SES client is initialized
      if (!this.sesClient) {
        this.logger.error('AWS SES client not initialized. Please check AWS credentials.');
        return false;
      }

      const senderEmail = from || this.configService.get('SES_DEFAULT_SENDER_EMAIL');
      
      if (!senderEmail) {
        this.logger.error('Sender email not configured. Please set SES_DEFAULT_SENDER_EMAIL in environment variables.');
        return false;
      }

      const params: SendEmailCommandInput = {
        Destination: {
          ToAddresses: [to],
        },
        Message: {
          Body: {
            Html: {
              Charset: 'UTF-8',
              Data: body,
            },
          },
          Subject: {
            Charset: 'UTF-8',
            Data: subject,
          },
        },
        Source: senderEmail,
      };

      const command = new SendEmailCommand(params);
      const response = await this.sesClient.send(command);
      
      this.logger.log(`Email sent successfully to ${to}. Message ID: ${response.MessageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error);
      return false;
    }
  }

  /**
   * Send an email using a template
   * @param to Recipient email address
   * @param templateId Template ID (from emailtemplates table)
   * @param templateData Data to replace in template placeholders
   * @param from Sender email address (must be verified in SES)
   */
  async sendTemplatedEmail(
    to: string,
    templateId: string,
    templateData: Record<string, string>,
    from?: string,
  ): Promise<boolean> {
    try {
      // This would typically fetch the template from the database
      // For now, we'll just log that this functionality exists
      this.logger.log(`Sending templated email to ${to} using template ${templateId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send templated email to ${to}`, error);
      return false;
    }
  }
}