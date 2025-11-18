import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from './audit.service';
import { NO_AUDIT } from './decorators/no-audit.decorator';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(
    private auditService: AuditService,
    private reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Check if audit logging should be skipped
    const noAudit = this.reflector.getAllAndOverride<boolean>(NO_AUDIT, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (noAudit) {
      return next.handle();
    }

    const startTime = Date.now();
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Extract user ID from request if available
    let userId: string | undefined;
    if (request.user && typeof request.user === 'object') {
      if ('id' in request.user) {
        userId = request.user.id as string;
      } else if ('userId' in request.user) {
        userId = request.user.userId as string;
      } else if ('sub' in request.user) {
        userId = request.user.sub as string;
      }
    }

    // Limit the size of request body to prevent oversized logs
    let requestBody: string | undefined;
    if (request.body && Object.keys(request.body).length > 0) {
      try {
        requestBody = JSON.stringify(request.body).substring(0, 1000);
      } catch (error) {
        requestBody = '[Unable to serialize request body]';
      }
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          // Success response
          const endTime = Date.now();
          const responseTime = endTime - startTime;

          this.logRequest({
            userId,
            request,
            response,
            requestBody,
            responseBody: data,
            responseTime,
            startTime,
          });
        },
        error: (error) => {
          // Error response
          const endTime = Date.now();
          const responseTime = endTime - startTime;

          this.logRequest({
            userId,
            request,
            response,
            requestBody,
            responseBody: error.response,
            responseTime,
            startTime,
            error,
          });
        },
      }),
    );
  }

  private async logRequest(options: {
    userId?: string;
    request: any;
    response: any;
    requestBody?: string;
    responseBody?: any;
    responseTime: number;
    startTime: number;
    error?: any;
  }) {
    const {
      userId,
      request,
      response,
      requestBody,
      responseBody,
      responseTime,
      startTime,
      error,
    } = options;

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

    await this.auditService.logAction({
      userId,
      action: `${request.method} ${request.originalUrl}`,
      method: request.method,
      url: request.originalUrl,
      userAgent: request.get('User-Agent'),
      ipAddress: this.getRealIp(request),
      statusCode: error ? error.status : response.statusCode,
      requestBody,
      responseBody: responseText,
      responseTime,
      timestamp: new Date(startTime),
    });
  }

  /**
   * Get real IP address considering proxies
   */
  private getRealIp(req: any): string | undefined {
    return (
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      (req.headers['x-real-ip'] as string) ||
      req.ip ||
      req.connection.remoteAddress
    );
  }
}