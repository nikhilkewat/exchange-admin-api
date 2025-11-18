import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
//import { PrismaClient } from '../../node_modules/.prisma/orders-client';
// import { PrismaClient } from '@prisma/orders-client';
import { PrismaClient } from '@prisma/orders-client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OrdersPrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private configService: ConfigService) {
    super({
      datasources: {
        db: {
          url: configService.get('EXCHANGE_ORDER_DB_URL'),
        },
      },
      // Enhanced connection pooling configuration to prevent connection exhaustion
      transactionOptions: {
        timeout: 5000,
        maxWait: 2000,
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}