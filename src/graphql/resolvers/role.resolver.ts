import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../guards/gql-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { RoleManagementService } from '../../role-management/services/role-management.service';
import { Role, PaginatedRoles } from '../types/user.type';
import { PaginationInput } from '../inputs/user.input';

@Resolver(() => Role)
@UseGuards(GqlAuthGuard, RolesGuard, PermissionsGuard)
export class RoleResolver {
  constructor(private readonly roleManagementService: RoleManagementService) {}

  @Query(() => PaginatedRoles, { description: 'Get all roles with pagination' })
  @Permissions([{ page: 'role-management', action: 'canview' }])
  async getRoles(
    @Args('pagination', { nullable: true }) pagination?: PaginationInput,
  ): Promise<PaginatedRoles> {
    const paginationDto = {
      page: pagination?.page || 1,
      limit: pagination?.limit || 10,
      sortBy: pagination?.sortBy || 'role',
      sortOrder: pagination?.sortOrder || 'asc',
    };

    return this.roleManagementService.getAllRoles(paginationDto);
  }

  @Query(() => Role, { description: 'Get role by ID' })
  @Permissions([{ page: 'role-management', action: 'canview' }])
  async getRole(@Args('id') id: string): Promise<Role> {
    return this.roleManagementService.getRoleById(id);
  }
}
