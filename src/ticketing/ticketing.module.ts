import { Module } from '@nestjs/common';
import { TicketingController } from './controllers/ticketing.controller';
import { TicketingService } from './services/ticketing.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [TicketingController],
  providers: [TicketingService],
  exports: [TicketingService],
})
export class TicketingModule {}