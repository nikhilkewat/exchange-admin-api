import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Exchange Admin API is running...';
  }

  getAppInfo(): { name: string; version: string; status: string; timestamp: string } {
    return {
      name: 'Exchange Admin API',
      version: process.env.npm_package_version || 'unknown',
      status: 'running',
      timestamp: new Date().toISOString(),
    };
  }
}