import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuditService } from './audit.service';

// Extend the Request interface to include the user property
interface AuthenticatedRequest extends Request {
  user?: any;
}

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  private readonly logger = new Logger(AuditMiddleware.name);

  constructor(private auditService: AuditService) {}

  use(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const startTime = Date.now();

    // Capture the original send function to intercept the response
    const originalSend = res.send;
    let responseBody: any;

    // Override the send function to capture response body
    res.send = function (body: any) {
      responseBody = body;
      return originalSend.call(this, body);
    };

    res.on('finish', async () => {
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      let userId: string | undefined;
      if (req.user && typeof req.user === 'object') {
        // Handle different possible structures of user object
        if ('id' in req.user) {
          userId = req.user.id as string;
        } else if ('userId' in req.user) {
          userId = req.user.userId as string;
        } else if ('sub' in req.user) {
          userId = req.user.sub as string;
        }
      }

      let requestBody: string | undefined;
      if (req.body && Object.keys(req.body).length > 0) {
        try {
          requestBody = JSON.stringify(req.body).substring(0, 1000);
        } catch (error) {
          requestBody = '[Unable to serialize request body]';
        }
      }

      let responseText: string | undefined;
      if (responseBody) {
        try {
          if (typeof responseBody === 'string') {
            responseText = responseBody.substring(0, 1000);
          } else {    
            responseText = JSON.stringify(responseBody).substring(0, 1000);
          }
        } catch (error) {
          responseText = '[Unable to serialize response body]';
        }
      }

      // Log the request
      await this.auditService.logAction({
        userId,
        action: `${req.method} ${req.originalUrl}`,
        method: req.method,
        url: req.originalUrl,
        userAgent: req.get('User-Agent'),
        ipAddress: this.getRealIp(req),
        statusCode: res.statusCode,
        requestBody,
        responseBody: responseText,
        responseTime,
        timestamp: new Date(startTime),
      });
    });

    next();
  }

  /**
   * Get real IP address considering proxies
   */
  private getRealIp(req: Request): string | undefined {
    return (
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      (req.headers['x-real-ip'] as string) ||
      req.ip ||
      req.connection.remoteAddress
    );
  }
}