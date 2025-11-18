import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { Express } from 'express';
import {
  TicketStatus,
  TicketPriority,
  TicketMessageType,
} from '../dto/ticket.dto';

@Injectable()
export class TicketingService {
  private s3Client: S3Client;
  
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService
  ) {
    // Initialize S3 client if AWS credentials are provided
    const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY');
    
    if (accessKeyId && secretAccessKey) {
      this.s3Client = new S3Client({
        region: this.configService.get('AWS_REGION') || 'us-east-1',
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
    }
  }

  // Ticket Queue Methods
  async getTicketQueue(filters: any, page: number, limit: number) {
    // Ensure limit is a valid number
    const validLimit = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    const validPage = typeof page === 'string' ? parseInt(page, 10) : page;
    
    // Validate values
    const safeLimit = isNaN(validLimit) || validLimit < 1 ? 10 : validLimit;
    const safePage = isNaN(validPage) || validPage < 1 ? 1 : validPage;
    
    const skip = (safePage - 1) * safeLimit;

    const tickets = await this.prisma.tickets.findMany({
      where: {
        status: filters.status,
        priority: filters.priority,
        assigned_to: filters.assignedTo,
        // Add search filter if provided
        ...(filters.search && {
          OR: [
            { subject: { contains: filters.search, mode: 'insensitive' } },
            { ticket_message: { some: { message: { contains: filters.search, mode: 'insensitive' } } } }
          ]
        })
      },
      skip,
      take: safeLimit,
      orderBy: {
        created_at: 'desc',
      },
      include: {
        Users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    const total = await this.prisma.tickets.count({
      where: {
        status: filters.status,
        priority: filters.priority,
        assigned_to: filters.assignedTo,
        // Add search filter if provided
        ...(filters.search && {
          OR: [
            { subject: { contains: filters.search, mode: 'insensitive' } },
            { ticket_message: { some: { message: { contains: filters.search, mode: 'insensitive' } } } }
          ]
        })
      },
    });

    return {
      tickets,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  // Ticket Detail Methods
  async getTicketDetail(ticketId: string) {
    return await this.prisma.tickets.findUnique({
      where: { id: ticketId },
      include: {
        Users: true,
        ticket_message: {
          orderBy: {
            created_at: 'asc',
          },
        },
      },
    });
  }

  async getTicketMessages(ticketId: string) {
    return await this.prisma.ticket_message.findMany({
      where: { ticket_id: ticketId },
      orderBy: { created_at: 'asc' },
    });
  }

  // User Context Methods
  async getUserContext(userId: string) {
    return await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isVerified: true,
        isBlocked: true,
        isDisabledAccount: true,
        createdAt: true,
      },
    });
  }

  async getUserRecentActivities(userId: string, limit: number = 5) {
    // This would typically join with various activity tables
    // For now, we'll return a placeholder with the correct structure
    return Array(limit).fill({
      id: 'activity-id-placeholder',
      type: 'LOGIN',
      description: 'User activity placeholder',
      timestamp: new Date(),
    });
  }

  // Ticket Properties Methods
  async updateTicketStatus(ticketId: string, status: TicketStatus) {
    return await this.prisma.tickets.update({
      where: { id: ticketId },
      data: { status, updated_at: new Date() },
    });
  }

  async updateTicketPriority(ticketId: string, priority: TicketPriority) {
    return await this.prisma.tickets.update({
      where: { id: ticketId },
      data: { priority, updated_at: new Date() },
    });
  }

  async assignTicket(ticketId: string, assignedTo: string) {
    return await this.prisma.tickets.update({
      where: { id: ticketId },
      data: { 
        assigned_to: assignedTo, 
        updated_at: new Date(),
      },
    });
  }

  async addInternalNote(ticketId: string, senderId: string, content: string) {
    return await this.prisma.ticket_message.create({
      data: {
        ticket_id: ticketId,
        sender_id: senderId,
        message: content,
        is_internal: true,
        message_by: 'InternalNote',
      },
    });
  }

  async updateTicketProperties(ticketId: string, data: any) {
    const updateData: any = {};
    
    if (data.status) updateData.status = data.status;
    if (data.priority) updateData.priority = data.priority;
    if (data.assignedTo) updateData.assigned_to = data.assignedTo;
    updateData.updated_at = new Date();
    
    return await this.prisma.tickets.update({
      where: { id: ticketId },
      data: updateData,
    });
  }

  // Helper Methods
  async createTicket(userId: string, subject: string, initialMessage: string) {
    // Generate a unique ticket UID
    const ticketCount = await this.prisma.tickets.count();
    const ticketUid = `TKT-${String(ticketCount + 1).padStart(6, '0')}`;
    
    return await this.prisma.tickets.create({
      data: {
        user_id: userId,
        subject,
        ticket_message: {
          create: {
            sender_id: userId,
            message: initialMessage,
            message_by: 'User',
          }
        }
      },
      include: {
        ticket_message: true,
      }
    });
  }

  async addMessageToTicket(ticketId: string, senderId: string, content: string, messageType: TicketMessageType = TicketMessageType.USER) {
    return await this.prisma.ticket_message.create({
      data: {
        ticket_id: ticketId,
        sender_id: senderId,
        message: content,
        message_by: messageType,
      },
    });
  }

  // Create a new ticket with initial message and attachments
  async createTicketWithAttachments(userId: string, subject: string, initialMessage: string, priority: TicketPriority = TicketPriority.MEDIUM, attachments?: any[]) {
    // Upload attachments to S3 if provided
    const attachmentUrls: string[] = [];
    if (attachments && attachments.length > 0) {
      for (const file of attachments) {
        try {
          const url = await this.uploadAttachmentToS3(file);
          attachmentUrls.push(url);
        } catch (error) {
          throw new Error(`Failed to upload attachment: ${error.message}`);
        }
      }
    }
    
    // Create the ticket with initial message
    const ticket = await this.prisma.tickets.create({
      data: {
        user_id: userId,
        subject,
        priority,
        ticket_message: {
          create: {
            sender_id: userId,
            message: initialMessage,
            message_by: 'User',
          }
        },
        ticket_attachements: attachmentUrls.length > 0 ? {
          create: attachmentUrls.map(url => ({
            attachement_url: url
          }))
        } : undefined
      },
      include: {
        ticket_message: true,
        ticket_attachements: true
      }
    });
    
    return ticket;
  }

  // Upload file to S3 and return the URL
  async uploadAttachmentToS3(file: any): Promise<string> {
    if (!this.s3Client) {
      throw new Error('AWS S3 is not configured');
    }

    const bucketName = this.configService.get('AWS_S3_BUCKET_NAME');
    if (!bucketName) {
      throw new Error('AWS S3 bucket name is not configured');
    }

    // Generate a unique key for the file
    const fileKey = `ticket-attachments/${randomUUID()}-${file.originalname}`;
    
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    try {
      await this.s3Client.send(command);
      // Return the public URL of the uploaded file
      return `https://${bucketName}.s3.${this.configService.get('AWS_REGION') || 'us-east-1'}.amazonaws.com/${fileKey}`;
    } catch (error) {
      throw new Error(`Failed to upload file to S3: ${error.message}`);
    }
  }
}