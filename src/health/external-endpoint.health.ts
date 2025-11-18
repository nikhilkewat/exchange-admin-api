import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom, timeout, catchError } from 'rxjs';
import { AxiosError } from 'axios';

export interface ExternalEndpointStatus {
  name: string;
  url: string;
  status: 'ok' | 'error' | 'timeout' | 'unknown';
  statusCode?: number;
  responseTime?: number;
  message?: string;
  timestamp: string;
}

@Injectable()
export class ExternalEndpointHealthService {
  constructor(private readonly httpService: HttpService) {}

  async checkEndpoint(url: string, name: string = 'Unknown'): Promise<ExternalEndpointStatus> {
    const startTime = Date.now();
    const status: ExternalEndpointStatus = {
      name,
      url,
      status: 'unknown',
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await lastValueFrom(
        this.httpService.get(url, { 
          timeout: 5000,
          validateStatus: () => true // Accept all status codes
        }).pipe(
          timeout(5000),
          catchError((error: AxiosError) => {
            throw error;
          })
        )
      );

      const endTime = Date.now();
      status.responseTime = endTime - startTime;
      status.statusCode = response.status;

      // Consider 2xx, 401, 403 as "ok" since the service is reachable
      if ((response.status >= 200 && response.status < 300) || 
          response.status === 401 || 
          response.status === 403) {
        status.status = 'ok';
      } else {
        status.status = 'error';
        status.message = `HTTP ${response.status}: ${response.statusText}`;
      }
    } catch (error) {
      const endTime = Date.now();
      status.responseTime = endTime - startTime;

      if (error instanceof AxiosError) {
        if (error.code === 'ECONNABORTED') {
          status.status = 'timeout';
          status.message = 'Request timeout (5s)';
        } else if (error.response) {
          status.status = 'error';
          status.statusCode = error.response.status;
          status.message = `HTTP ${error.response.status}: ${error.response.statusText}`;
        } else if (error.request) {
          status.status = 'error';
          status.message = 'Network error: Unable to reach endpoint';
        } else {
          status.status = 'error';
          status.message = error.message || 'Unknown error';
        }
      } else {
        status.status = 'error';
        status.message = error instanceof Error ? error.message : 'Unknown error';
      }
    }

    return status;
  }

  async checkMultipleEndpoints(endpoints: { name: string; url: string }[]): Promise<ExternalEndpointStatus[]> {
    const checks = endpoints.map(({ name, url }) => this.checkEndpoint(url, name));
    return Promise.all(checks);
  }
}