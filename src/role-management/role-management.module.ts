import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

// Controllers
import { RolesController } from './controllers/roles.controller';
import { RolePermissionsController } from './controllers/role-permissions.controller';
import { PageMasterController } from './controllers/page-master.controller';

// Services
import { RoleManagementService } from './services/role-management.service';
import { RolePermissionsService } from './services/role-permissions.service';
import { PageMasterService } from './services/page-master.service';

@Module({
  imports: [
    PrismaModule, // For database access
    AuthModule, // For authentication guards and role validation
  ],
  controllers: [
    RolesController,
    RolePermissionsController,
    PageMasterController,
  ],
  providers: [
    // Services
    RoleManagementService,
    RolePermissionsService,
    PageMasterService,
  ],
  exports: [
    // Export services for use in other modules
    RoleManagementService,
    RolePermissionsService,
    PageMasterService,
  ],
})
export class RoleManagementModule {}
