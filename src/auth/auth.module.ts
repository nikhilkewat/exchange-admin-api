import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { UsersService } from './services/users.service';
import { RolesService } from './services/roles.service';
import { RoleValidationService } from './services/role-validation.service';
import { DynamicRoleManagerService } from './services/dynamic-role-manager.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleAuthController } from './controllers/google-auth.controller';
import { GoogleStrategy } from './strategies/google.strategy';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { StringValue } from 'ms';

@Module({
  imports: [
    PassportModule.register({ session: false }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN as StringValue || '15m' }, // Shorter access token expiry
    }),
  ],
  controllers: [AuthController, GoogleAuthController],
  providers: [
    AuthService,
    UsersService,
    RolesService,
    RoleValidationService,
    DynamicRoleManagerService,
    JwtStrategy,
    GoogleStrategy,
    RolesGuard,
    PermissionsGuard,
  ],
  exports: [
    AuthService,
    JwtModule,
    RolesGuard,
    PermissionsGuard,
    RoleValidationService,
    DynamicRoleManagerService,
  ], // Export all role services
})
export class AuthModule {}
