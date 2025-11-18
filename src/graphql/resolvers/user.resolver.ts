import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../guards/gql-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { UserManagementService } from '../../user-management/services/user-management.service';
import { User, PaginatedUsers } from '../types/user.type';
import {
  UserFilterInput,
  PaginationInput,
  UpdateKycStatusInput,
} from '../inputs/user.input';

@Resolver(() => User)
@UseGuards(GqlAuthGuard, RolesGuard, PermissionsGuard)
export class UserResolver {
  constructor(private readonly userManagementService: UserManagementService) {}

  @Query(() => PaginatedUsers, {
    description:
      'Get all users with pagination and filtering. Special behavior: Use limit=0 to retrieve ALL users without pagination',
  })
  @Permissions([{ page: 'user-management', action: 'canview' }])
  async getUsers(
    @Args('pagination', { nullable: true }) pagination?: PaginationInput,
    @Args('filter', { nullable: true }) filter?: UserFilterInput,
  ): Promise<any> {
    const paginationDto = {
      page: pagination?.page || 1,
      limit: pagination?.limit || 10,
      sortBy: pagination?.sortBy || 'createdAt',
      sortOrder: pagination?.sortOrder || 'desc',
    };

    const filterDto = {
      email: filter?.email,
      firstName: filter?.firstName,
      lastName: filter?.lastName,
      isBlocked: filter?.isBlocked,
      isDisabledAccount: filter?.isDisabledAccount,
      isVerified: filter?.isVerified,
      role: filter?.role,
      createdAfter: filter?.createdAfter,
      createdBefore: filter?.createdBefore,
    };

    return this.userManagementService.getAllUsers(paginationDto, filterDto);
  }

  @Query(() => User, { description: 'Get user by ID' })
  @Permissions([{ page: 'user-management', action: 'canview' }])
  async getUser(@Args('id') id: string): Promise<User> {
    return this.userManagementService.getUserById(id);
  }

  @Mutation(() => User, { description: 'Update user KYC verification status' })
  @Permissions([{ page: 'user-management', action: 'canupdate' }])
  async updateUserKycStatus(
    @Args('id') id: string,
    @Args('input') input: UpdateKycStatusInput,
  ): Promise<User> {
    const updateDto = {
      kycStatus: input.kycStatus,
      reason: input.reason,
    };

    return this.userManagementService.updateKycStatus(id, updateDto);
  }
}
