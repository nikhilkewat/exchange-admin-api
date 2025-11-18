import { Injectable, Logger } from '@nestjs/common';
import { AuditService } from '../../audit/audit.service'; // Import the new audit service

// This is a compatibility layer to maintain the same interface
// but delegate to the new database-based audit service
@Injectable()
export class LegacyAuditService {
  private readonly logger = new Logger(LegacyAuditService.name);

  constructor(private auditService: AuditService) {}

  /**
   * Log user action to audit trail (compatibility method)
   * This implementation delegates to the new database-based audit service
   */
  async logAction(userId: string, action: string, details?: any): Promise<void> {
    try {
      await this.auditService.logAction({
        userId,
        action: `Legacy User Management: ${action}`,
        method: 'INTERNAL',
        url: 'legacy-user-management-service',
        requestBody: details ? JSON.stringify(details).substring(0, 1000) : undefined,
        timestamp: new Date(),
      });
    } catch (error) {
      this.logger.error('Failed to log to audit service:', error);
    }
  }
}
