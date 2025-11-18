import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './prisma.service';
import { OrdersPrismaService } from './orders-prisma.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [PrismaService, OrdersPrismaService],
  exports: [PrismaService, OrdersPrismaService],
})
export class PrismaModule {}
