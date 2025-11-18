import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { HealthController } from './health.controller';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersPrismaService } from '../prisma/orders-prisma.service'; // Add this import
import { FireblocksHealthIndicator } from './fireblocks.health';
import { ExternalEndpointHealthService } from './external-endpoint.health';
import { PM2HealthIndicator } from './pm2.health';

@Module({
  imports: [
    TerminusModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
  ],
  controllers: [HealthController],
  providers: [
    // Remove PrismaService from providers since it's a global singleton
    FireblocksHealthIndicator,
    ExternalEndpointHealthService,
    PM2HealthIndicator,
  ],
  exports: [
    FireblocksHealthIndicator,
    ExternalEndpointHealthService,
    PM2HealthIndicator,
  ],
})
export class HealthModule {}