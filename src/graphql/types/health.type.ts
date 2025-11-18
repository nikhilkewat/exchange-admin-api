import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class ServiceStatus {
  @Field()
  status: string;

  @Field({ nullable: true })
  message?: string;

  @Field()
  timestamp: string;
}

@ObjectType()
export class ExternalEndpointStatus {
  @Field()
  name: string;

  @Field()
  url: string;

  @Field()
  status: string;

  @Field({ nullable: true })
  statusCode?: number;

  @Field({ nullable: true })
  responseTime?: number;

  @Field({ nullable: true })
  message?: string;

  @Field()
  timestamp: string;
}

@ObjectType()
export class HealthStatus {
  @Field()
  status: string;

  @Field()
  timestamp: string;

  @Field()
  version: string;

  @Field(() => ServiceStatus)
  api: ServiceStatus;

  @Field(() => ServiceStatus)
  database: ServiceStatus;

  @Field(() => ServiceStatus, { nullable: true })
  ordersDatabase?: ServiceStatus;

  @Field(() => ServiceStatus, { nullable: true })
  fireblocks?: ServiceStatus;

  @Field(() => ServiceStatus, { nullable: true })
  redis?: ServiceStatus;

  @Field(() => [ExternalEndpointStatus], { nullable: true })
  microservices?: ExternalEndpointStatus[];
}