import { Resolver, Query, Args } from '@nestjs/graphql';
import { ConfigService } from '@nestjs/config';
import { HealthStatus, ServiceStatus, ExternalEndpointStatus } from '../types/health.type';
import { PrismaService } from '../../prisma/prisma.service';
import { FireblocksHealthIndicator } from '../../health/fireblocks.health';
import { ExternalEndpointHealthService } from '../../health/external-endpoint.health';

@Resolver()
export class HealthResolver {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private fireblocksHealth: FireblocksHealthIndicator,
    private externalEndpointHealth: ExternalEndpointHealthService,
  ) {}

  @Query(() => HealthStatus, { description: 'Get health status of the application' })
  async healthCheck(): Promise<HealthStatus> {
    const healthStatus: HealthStatus = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || 'unknown',
      api: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
      database: {
        status: 'degraded',
        timestamp: new Date().toISOString(),
      },
    };

    // Check main database connection
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      healthStatus.database = {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      healthStatus.database = {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
      healthStatus.status = 'error';
    }

    // Check Fireblocks service
    try {
      await this.fireblocksHealth.isHealthy('fireblocks');
      healthStatus['fireblocks'] = {
        status: 'ok',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      healthStatus['fireblocks'] = {
        status: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      };
      if (healthStatus.status === 'ok') {
        healthStatus.status = 'degraded';
      }
    }

    // Check external endpoints/microservices from environment variables
    try {
      const microservices = this.getMicroservicesFromEnv();
      if (microservices.length > 0) {
        const endpointStatuses = await this.externalEndpointHealth.checkMultipleEndpoints(microservices);
        healthStatus['microservices'] = endpointStatuses;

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

  @Query(() => [ExternalEndpointStatus], { description: 'Check status of specific endpoints' })
  async checkEndpoints(
    @Args('urls', { type: () => [String], nullable: true }) urls: string[]
  ): Promise<ExternalEndpointStatus[]> {
    try {
      const endpoints = urls.map(url => ({ name: 'External Service', url }));
      return await this.externalEndpointHealth.checkMultipleEndpoints(endpoints);
    } catch (error) {
      throw new Error(error.message || 'Failed to check endpoints');
    }
  }
}