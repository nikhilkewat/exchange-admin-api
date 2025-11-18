import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { UserManagementModule } from '../user-management/user-management.module';
import { RoleManagementModule } from '../role-management/role-management.module';
import { FinancialAnalyticsModule } from '../financial-analytics/financial-analytics.module';
import { HealthResolver } from './resolvers/health.resolver';
import { PrismaService } from '../prisma/prisma.service';
import { FireblocksHealthIndicator } from '../health/fireblocks.health';
import { ExternalEndpointHealthService } from '../health/external-endpoint.health';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/graphql/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    AuthModule,
    UserManagementModule,
    RoleManagementModule,
    FinancialAnalyticsModule,
  ],
  providers: [
    HealthResolver, 
    PrismaService, 
    FireblocksHealthIndicator,
    ExternalEndpointHealthService,
  ],
})
export class GraphqlModule {}