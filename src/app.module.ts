import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { RoleManagementModule } from './role-management/role-management.module';
import { UserManagementModule } from './user-management/user-management.module';
import { GraphqlModule } from './graphql/graphql.module';
import { FinancialAnalyticsModule } from './financial-analytics/financial-analytics.module';
import { AssetManagementModule } from './asset-management/asset-management.module';
import { HealthModule } from './health/health.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { TicketingModule } from './ticketing/ticketing.module';
import { NotificationsModule } from './notifications/notifications.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { AuditModule } from './audit';
import { AuditInterceptor } from './audit/audit.interceptor';
import { SharedModule } from './shared/shared.module';
import { ChatModule } from './chat';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    RoleManagementModule,
    UserManagementModule,
    GraphqlModule,
    FinancialAnalyticsModule,
    AssetManagementModule,
    HealthModule,
    WebhooksModule,
    TicketingModule,
    NotificationsModule,
    EmailTemplatesModule,
    AuditModule,
    SharedModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}