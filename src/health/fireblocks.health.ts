import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';
import * as https from 'https';

@Injectable()
export class FireblocksHealthIndicator extends HealthIndicator {
  constructor(
    private configService: ConfigService,
  ) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const fireblocksApiUrl = this.configService.get<string>('FIREBLOCKS_API_URL');

    if (!fireblocksApiUrl) {
      const result = this.getStatus(key, false, {
        message: 'FIREBLOCKS_API_URL not configured in environment variables',
      });
      throw new HealthCheckError('Fireblocks health check failed', result);
    }

    try {
      // Attempt to ping the Fireblocks API
      const statusCode = await this.makeHttpsRequest(fireblocksApiUrl);

      const isHealthy = statusCode === 200 || statusCode === 401 || statusCode === 403;

      const result = this.getStatus(key, isHealthy, {
        statusCode,
        url: fireblocksApiUrl,
      });

      if (isHealthy) {
        return result;
      }

      throw new HealthCheckError('Fireblocks health check failed', result);
    } catch (error) {
      const result = this.getStatus(key, false, {
        message: error.message || 'Unknown error occurred',
      });
      throw new HealthCheckError('Fireblocks health check failed', result);
    }
  }

  private makeHttpsRequest(url: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);

      const options = {
        hostname: parsedUrl.hostname,
        port: 443,
        path: parsedUrl.pathname,
        method: 'GET',
        timeout: 5000,
      };

      const req = https.request(options, (res) => {
        resolve(res.statusCode || 0);
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.end();
    });
  }
}