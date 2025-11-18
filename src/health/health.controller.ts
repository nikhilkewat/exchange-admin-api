import { Controller, Get, HttpStatus, HttpException, Query } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersPrismaService } from '../prisma/orders-prisma.service'; // Add this import
import { FireblocksHealthIndicator } from './fireblocks.health';
import { ExternalEndpointHealthService, ExternalEndpointStatus } from './external-endpoint.health';
import { PM2HealthIndicator, PM2ProcessInfo } from './pm2.health';

// Add OS module for system metrics
import * as os from 'os';

class ServiceStatus {
  status: 'ok' | 'error' | 'degraded' | 'not_applicable';
  message?: string;
  timestamp: string;
}

class SystemMetrics {
  cpuUsage?: number;
  memoryUsage?: {
    total: number;
    free: number;
    used: number;
    percentage: number;
    // Formatted values based on size
    totalFormatted?: string;
    freeFormatted?: string;
    usedFormatted?: string;
  };
  uptime?: number;
  loadAverage?: number[];
}

class HealthStatusDto {
  status: 'ok' | 'error' | 'degraded';
  timestamp: string;
  version: string;
  services: {
    api: ServiceStatus;
    database: ServiceStatus;
    ordersDatabase?: ServiceStatus; // Add this
    fireblocks?: ServiceStatus;
    redis?: ServiceStatus;
    externalServices?: Record<string, ServiceStatus>;
    aws?: ServiceStatus;
    pm2?: ServiceStatus;
  };
  system?: SystemMetrics;
  microservices?: ExternalEndpointStatus[];
  pm2Processes?: PM2ProcessInfo[];
}

@Controller('health')
@ApiTags('Health Check')
export class HealthController {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private ordersPrisma: OrdersPrismaService, // Add this
    private fireblocksHealth: FireblocksHealthIndicator,
    private externalEndpointHealth: ExternalEndpointHealthService,
    private pm2Health: PM2HealthIndicator,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Health status of the application', type: HealthStatusDto })
  async checkHealth(): Promise<HealthStatusDto> {
    const healthStatus: HealthStatusDto = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || 'unknown',
      services: {
        api: {
          status: 'ok',
          timestamp: new Date().toISOString(),
        },
        database: {
          status: 'degraded',
          timestamp: new Date().toISOString(),
        },
      },
      system: this.getSystemMetrics(),
    };

    // Check main database connection
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      healthStatus.services.database = {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      healthStatus.services.database = {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
      healthStatus.status = 'error';
    }

    // Check orders database connection
    try {
      await this.ordersPrisma.$queryRaw`SELECT 1`;
      healthStatus.services.ordersDatabase = {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      healthStatus.services.ordersDatabase = {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
      healthStatus.status = 'error';
    }

    // Check AWS services if configured
    if (this.isAwsConfigured()) {
      try {
        await this.checkAwsServices();
        healthStatus.services.aws = {
          status: 'ok',
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        healthStatus.services.aws = {
          status: 'error',
          message: error.message,
          timestamp: new Date().toISOString(),
        };
        if (healthStatus.status === 'ok') {
          healthStatus.status = 'degraded';
        }
      }
    }

    // Check Fireblocks service
    try {
      await this.fireblocksHealth.isHealthy('fireblocks');
      healthStatus.services.fireblocks = {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      healthStatus.services.fireblocks = {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
      if (healthStatus.status === 'ok') {
        healthStatus.status = 'degraded';
      }
    }

    // Check PM2 processes
    try {
      const pm2Processes = await this.pm2Health.getPM2Processes();
      healthStatus.pm2Processes = pm2Processes;
      healthStatus.services.pm2 = {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      healthStatus.services.pm2 = {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
      // PM2 error shouldn't affect overall health status
    }

    // Check external endpoints/microservices from environment variables
    try {
      const microservices = this.getMicroservicesFromEnv();
      if (microservices.length > 0) {
        const endpointStatuses = await this.externalEndpointHealth.checkMultipleEndpoints(microservices);
        healthStatus.microservices = endpointStatuses;

        // Check if any microservice is down
        const hasFailedService = endpointStatuses.some(status => status.status === 'error' || status.status === 'timeout');
        if (hasFailedService && healthStatus.status === 'ok') {
          healthStatus.status = 'degraded';
        }
      }
    } catch (error) {
      // Log error but don't fail the entire health check
      console.error('Error checking external endpoints:', error);
    }

    return healthStatus;
  }

  private getSystemMetrics(): SystemMetrics {
    try {
      const cpus = os.cpus();
      const cpuUsage = cpus.length > 0 ? 
        cpus.map(cpu => cpu.times).reduce((acc, times) => {
          const total = Object.values(times).reduce((a, b) => a + b, 0);
          const idle = times.idle;
          return acc + (1 - idle / total) * 100;
        }, 0) / cpus.length : 0;

      const totalMemory = os.totalmem();
      const freeMemory = os.freemem();
      const usedMemory = totalMemory - freeMemory;

      // Helper function to format bytes into appropriate units
      const formatBytes = (bytes: number): string => {
        if (bytes < 1024) {
          return `${bytes} B`;
        } else if (bytes < 1024 * 1024) {
          return `${(bytes / 1024).toFixed(2)} KB`;
        } else if (bytes < 1024 * 1024 * 1024) {
          return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        } else {
          return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
        }
      };

      return {
        cpuUsage: parseFloat(cpuUsage.toFixed(2)),
        memoryUsage: {
          total: totalMemory,
          free: freeMemory,
          used: usedMemory,
          percentage: parseFloat(((usedMemory / totalMemory) * 100).toFixed(2)),
          // Adding formatted values
          totalFormatted: formatBytes(totalMemory),
          freeFormatted: formatBytes(freeMemory),
          usedFormatted: formatBytes(usedMemory),
        },
        uptime: os.uptime(),
        loadAverage: os.loadavg(),
      };
    } catch (error) {
      console.error('Error getting system metrics:', error);
      return {};
    }
  }

  private isAwsConfigured(): boolean {
    const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY');
    return !!(accessKeyId && secretAccessKey);
  }

  private async checkAwsServices(): Promise<void> {
    // This is a placeholder for actual AWS service checks
    // In a real implementation, you would check specific AWS services like S3, EC2, etc.
    const region = this.configService.get('AWS_REGION') || 'us-east-1';
    
    // For now, we'll just verify that we can access AWS configuration
    if (!this.isAwsConfigured()) {
      throw new Error('AWS credentials not configured');
    }
    
    // In a real implementation, you might check:
    // 1. S3 bucket accessibility
    // 2. EC2 instance status (if running on EC2)
    // 3. CloudWatch metrics availability
    // 4. Other AWS service endpoints
    
    // For now, we'll just do a basic check
    console.log(`AWS services configured for region: ${region}`);
  }

  private getMicroservicesFromEnv(): { name: string; url: string }[] {
    const microservices: { name: string; url: string }[] = [];
    
    // Get all environment variables that start with EX_API_
    const envVars = Object.keys(process.env);
    const exApiVars = envVars.filter(key => key.startsWith('EX_API_'));
    
    for (const key of exApiVars) {
      const value = this.configService.get<string>(key);
      if (value) {
        // Convert key to readable name (EX_API_AUTH_SERVICE_URL -> Auth Service)
        const name = key
          .replace('EX_API_', '')
          .replace('_SERVICE_URL', '')
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, char => char.toUpperCase());
        
        // Handle URLs that might not have protocol
        let url = value;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          url = `http://${value}`;
        }
        
        microservices.push({ name, url });
      }
    }
    
    // Also add the exchange API endpoint you mentioned
    microservices.push({ name: 'Exchange API', url: 'https://exchangeapi.demoapps.space/' });
    
    return microservices;
  }

  @Get('liveness')
  @ApiOperation({ summary: 'Liveness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Application is live' })
  async livenessProbe(): Promise<{ status: string; timestamp: string }> {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('readiness')
  @ApiOperation({ summary: 'Readiness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Application is ready to serve requests' })
  @ApiResponse({ status: 503, description: 'Application is not ready' })
  async readinessProbe(): Promise<{ status: string; timestamp: string }> {
    // Check if the application is ready to serve requests
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      // Also check orders database
      await this.ordersPrisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      // Return 503 status code
      throw new HttpException({
        status: 'error',
        timestamp: new Date().toISOString(),
        message: 'Database not ready'
      }, HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  @Get('endpoints')
  @ApiOperation({ summary: 'Check status of specific endpoints' })
  @ApiResponse({ status: 200, description: 'Endpoint status check results' })
  async checkEndpoints(
    @Query('urls') urls: string
  ): Promise<ExternalEndpointStatus[]> {
    try {
      const urlList = urls ? urls.split(',') : [];
      const endpoints = urlList.map(url => ({ name: 'External Service', url: url.trim() }));
      return await this.externalEndpointHealth.checkMultipleEndpoints(endpoints);
    } catch (error) {
      throw new HttpException({
        status: 'error',
        timestamp: new Date().toISOString(),
        message: error.message || 'Failed to check endpoints'
      }, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Get system metrics including CPU, memory, and uptime' })
  @ApiResponse({ status: 200, description: 'System metrics' })
  async getMetrics(): Promise<SystemMetrics> {
    return this.getSystemMetrics();
  }

  @Get('pm2')
  @ApiOperation({ summary: 'Get PM2 process list and status' })
  @ApiResponse({ status: 200, description: 'PM2 process information' })
  async getPm2Processes(): Promise<PM2ProcessInfo[]> {
    try {
      return await this.pm2Health.getPM2Processes();
    } catch (error) {
      throw new HttpException({
        status: 'error',
        timestamp: new Date().toISOString(),
        message: error.message || 'Failed to retrieve PM2 processes'
      }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

}