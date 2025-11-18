import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field(() => ID)
  id: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  firstName?: string;

  @Field({ nullable: true })
  lastName?: string;

  @Field({ nullable: true })
  phone?: string;

  @Field({ nullable: true })
  country?: string;

  @Field({ nullable: true })
  city?: string;

  @Field()
  isBlocked: boolean;

  @Field()
  isDisabledAccount: boolean;

  @Field()
  isVerified: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt?: Date;

  @Field(() => [String])
  roles: string[];

  @Field({ nullable: true })
  roleCount?: number;
}

@ObjectType()
export class UserSummary {
  @Field()
  totalUsers: number;

  @Field()
  newUsers24h: number;

  @Field()
  pendingKyc: number;

  @Field()
  bannedUsers: number;

  @Field()
  formPending: number;
}

@ObjectType()
export class PaginatedUsers {
  @Field(() => [User])
  data: User[];

  @Field()
  total: number;

  @Field()
  page: number;

  @Field()
  limit: number;

  @Field()
  totalPages: number;

  @Field()
  hasNext: boolean;

  @Field()
  hasPrev: boolean;

  @Field(() => UserSummary)
  summary: UserSummary;
}

@ObjectType()
export class Role {
  @Field(() => ID)
  id: string;

  @Field()
  role: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt?: Date;

  @Field({ nullable: true })
  userCount?: number;

  @Field({ nullable: true })
  permissionCount?: number;
}

@ObjectType()
export class PaginatedRoles {
  @Field(() => [Role])
  data: Role[];

  @Field()
  total: number;

  @Field()
  page: number;

  @Field()
  limit: number;

  @Field()
  totalPages: number;

  @Field()
  hasNext: boolean;

  @Field()
  hasPrev: boolean;
}