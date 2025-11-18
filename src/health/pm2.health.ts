import { Injectable } from '@nestjs/common';
const pm2 = require('pm2');

export interface PM2ProcessInfo {
  name?: string;
  pid?: number;
  status?: string;
  cpu?: number;
  memory?: number;
  memoryFormatted?: string;
  uptime?: number;
  uptimeFormatted?: string;
}

@Injectable()
export class PM2HealthIndicator {
  /**
   * Get PM2 process list
   */
  async getPM2Processes(): Promise<PM2ProcessInfo[]> {
    try {
      // Dynamically import pm2 to avoid issues with module loading
      
      
      return new Promise((resolve, reject) => {
        pm2.connect((err) => {
          if (err) {
            console.log(err);
            reject(err);
            return;
          }

          pm2.list((err, processes) => {
            pm2.disconnect();
            
            if (err) {
              reject(err);
              return;
            }

            const processInfo: PM2ProcessInfo[] = processes.map(process => ({
              name: process.name,
              pid: process.pid,
              status: process.pm2_env?.status,
              cpu: process.monit?.cpu,
              memory: process.monit?.memory,
              memoryFormatted: process.monit?.memory ? this.formatBytes(process.monit.memory) : undefined,
              uptime: process.pm2_env?.pm_uptime ? 
                Math.floor((Date.now() - process.pm2_env.pm_uptime) / 1000) : undefined,
              uptimeFormatted: process.pm2_env?.pm_uptime ? 
                this.formatUptime(Math.floor((Date.now() - process.pm2_env.pm_uptime) / 1000)) : undefined
            }));

            resolve(processInfo);
          });
        });
      });
    } catch (error) {
      throw new Error(`Failed to initialize PM2: ${error.message}`);
    }
  }

  /**
   * Check if PM2 is running and accessible
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.getPM2Processes();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Format bytes into human-readable format
   */
  private formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    } else if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    } else if (bytes < 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    } else {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
  }

  /**
   * Format uptime into human-readable format
   */
  private formatUptime(seconds: number): string {
    const days = Math.floor(seconds / (24 * 3600));
    seconds %= 24 * 3600;
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    seconds %= 60;

    let result = '';
    if (days > 0) result += `${days}d `;
    if (hours > 0) result += `${hours}h `;
    if (minutes > 0) result += `${minutes}m `;
    result += `${seconds}s`;

    return result.trim();
  }
}