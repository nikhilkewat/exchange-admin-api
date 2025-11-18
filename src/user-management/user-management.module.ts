import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { UserManagementController } from './controllers/user-management.controller';
import { UserActionController } from './controllers/user-action.controller';
import { UserManagementService } from './services/user-management.service';
import { LegacyAuditService } from './services/audit.service'; // Import the legacy audit service
import { AuditModule } from '../audit/audit.module'; // Import the new audit module
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule, // Import AuthModule to access RoleValidationService, RolesGuard, and PermissionsGuard
    AuditModule, // Import AuditModule to access the new AuditService
    SharedModule, // Import SharedModule to access BlockchainExplorerService
  ],
  controllers: [UserManagementController, UserActionController],
  providers: [UserManagementService, LegacyAuditService], // Provide the legacy audit service
  exports: [UserManagementService],
})
export class UserManagementModule {}