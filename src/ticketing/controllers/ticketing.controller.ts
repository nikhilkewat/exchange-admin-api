import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { TicketingService } from '../services/ticketing.service';
import {
  TicketQueueItemDto,
  TicketQueueFilterDto,
  TicketDetailDto,
  TicketMessageDto,
  TicketUserContextDto,
  TicketUserActivitySummaryDto,
  UpdateTicketStatusDto,
  UpdateTicketPriorityDto,
  AssignTicketDto,
  AddInternalNoteDto,
  TicketPropertyUpdateDto,
  TicketMacroDto,
  CreateTicketMacroDto,
  UpdateTicketMacroDto,
  CreateTicketDto,
} from '../dto/ticket.dto';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';

@ApiTags('Ticketing')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
@Controller('tickets')
export class TicketingController {
  constructor(private readonly ticketingService: TicketingService) {}

  // Ticket Queue Endpoints
  @Get('queue')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canview' }])
  @ApiOperation({ summary: 'Get ticket queue' })
  @ApiResponse({
    status: 200,
    description: 'Returns list of tickets for the queue',
    type: [TicketQueueItemDto],
  })
  async getTicketQueue(
    @Query() filters: TicketQueueFilterDto,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    // Ensure page and limit are numbers
    const pageNumber = typeof page === 'string' ? parseInt(page, 10) : page;
    const limitNumber = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    
    // Validate page and limit values
    const validPage = isNaN(pageNumber) || pageNumber < 1 ? 1 : pageNumber;
    const validLimit = isNaN(limitNumber) || limitNumber < 1 ? 10 : limitNumber;
    
    return await this.ticketingService.getTicketQueue(filters, validPage, validLimit);
  }

  // Ticket Detail Endpoints
  @Get(':id')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canview' }])
  @ApiOperation({ summary: 'Get ticket detail' })
  @ApiResponse({
    status: 200,
    description: 'Returns detailed ticket information',
    type: TicketDetailDto,
  })
  async getTicketDetail(@Param('id') ticketId: string) {
    return await this.ticketingService.getTicketDetail(ticketId);
  }

  @Get(':id/messages')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canview' }])
  @ApiOperation({ summary: 'Get ticket messages' })
  @ApiResponse({
    status: 200,
    description: 'Returns ticket conversation history',
    type: [TicketMessageDto],
  })
  async getTicketMessages(@Param('id') ticketId: string) {
    return await this.ticketingService.getTicketMessages(ticketId);
  }

  // User Context Panel Endpoints
  @Get(':id/user-context')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canview' }])
  @ApiOperation({ summary: 'Get user context for ticket' })
  @ApiResponse({
    status: 200,
    description: 'Returns user information for context panel',
    type: TicketUserContextDto,
  })
  async getUserContext(@Param('id') ticketId: string) {
    const ticket = await this.ticketingService.getTicketDetail(ticketId);
    return await this.ticketingService.getUserContext(ticket?.user_id!);
  }

  @Get(':id/user-activities')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canview' }])
  @ApiOperation({ summary: 'Get user recent activities' })
  @ApiResponse({
    status: 200,
    description: 'Returns user recent activities for context panel',
    type: [TicketUserActivitySummaryDto],
  })
  async getUserRecentActivities(
    @Param('id') ticketId: string,
    @Query('limit') limit: number = 5,
  ) {
    // Ensure limit is a number
    const limitNumber = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    const validLimit = isNaN(limitNumber) || limitNumber < 1 ? 5 : limitNumber;
    
    const ticket = await this.ticketingService.getTicketDetail(ticketId);
    return await this.ticketingService.getUserRecentActivities(
      ticket?.user_id!,
      validLimit,
    );
  }

  // Ticket Properties Panel Endpoints
  @Put(':id/status')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canupdate' }])
  @ApiOperation({ summary: 'Update ticket status' })
  @ApiResponse({
    status: 200,
    description: 'Ticket status updated successfully',
  })
  async updateTicketStatus(
    @Param('id') ticketId: string,
    @Body() updateDto: UpdateTicketStatusDto,
  ) {
    return await this.ticketingService.updateTicketStatus(
      ticketId,
      updateDto.status,
    );
  }

  @Put(':id/priority')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canupdate' }])
  @ApiOperation({ summary: 'Update ticket priority' })
  @ApiResponse({
    status: 200,
    description: 'Ticket priority updated successfully',
  })
  async updateTicketPriority(
    @Param('id') ticketId: string,
    @Body() updateDto: UpdateTicketPriorityDto,
  ) {
    return await this.ticketingService.updateTicketPriority(
      ticketId,
      updateDto.priority,
    );
  }

  @Put(':id/assign')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canupdate' }])
  @ApiOperation({ summary: 'Assign ticket to agent' })
  @ApiResponse({
    status: 200,
    description: 'Ticket assigned successfully',
  })
  async assignTicket(
    @Param('id') ticketId: string,
    @Body() assignDto: AssignTicketDto,
  ) {
    return await this.ticketingService.assignTicket(
      ticketId,
      assignDto.assignedTo,
    );
  }

  @Post(':id/internal-note')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canadd' }])
  @ApiOperation({ summary: 'Add internal note to ticket' })
  @ApiResponse({
    status: 201,
    description: 'Internal note added successfully',
  })
  async addInternalNote(
    @Param('id') ticketId: string,
    @Body() noteDto: AddInternalNoteDto,
  ) {
    // In a real implementation, we would get the sender ID from the authenticated user
    const senderId = 'current-user-id';
    return await this.ticketingService.addInternalNote(
      ticketId,
      senderId,
      noteDto.content,
    );
  }

  @Put(':id/properties')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canupdate' }])
  @ApiOperation({ summary: 'Update multiple ticket properties' })
  @ApiResponse({
    status: 200,
    description: 'Ticket properties updated successfully',
  })
  async updateTicketProperties(
    @Param('id') ticketId: string,
    @Body() updateDto: TicketPropertyUpdateDto,
  ) {
    return await this.ticketingService.updateTicketProperties(
      ticketId,
      updateDto,
    );
  }

  // Create ticket with message and attachments
  @Post('create-with-attachments')
  @Roles('SUPPORT_AGENT', 'ADMIN')
  @Permissions([{ page: 'ticketing', action: 'canadd' }])
  @UseInterceptors(FilesInterceptor('attachments'))
  @ApiOperation({ summary: 'Create ticket with message and attachments' })
  @ApiResponse({
    status: 201,
    description: 'Ticket created successfully with message and attachments',
    type: TicketDetailDto,
  })
  async createTicketWithAttachments(
    @Body() createDto: CreateTicketDto,
    @UploadedFiles() attachments?: any[]
  ) {
    // In a real implementation, we would get the user ID from the authenticated user
    const userId = 'current-user-id';
    return await this.ticketingService.createTicketWithAttachments(
      userId,
      createDto.subject,
      createDto.message,
      createDto.priority,
      attachments,
    );
  }

}