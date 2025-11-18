import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService, User } from './users.service';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from '../dto/auth.dto';
import { RolesService } from './roles.service';
import { RoleValidationService } from './role-validation.service';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
    private rolesService: RolesService,
    private roleValidationService: RoleValidationService,
  ) {}

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.prisma.users.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new UnauthorizedException('User with this email already exists');
    }

    const user = await this.usersService.create(registerDto);

    // Get the full user details from database
    const fullUser = await this.prisma.users.findUnique({
      where: { email: registerDto.email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isVerified: true,
        createdAt: true,
      },
    });

    if (!fullUser) {
      throw new UnauthorizedException('User creation failed');
    }

    let userRoles: string[] = [];

    // If roles are specified in the registration, assign them
    if (registerDto.roles && registerDto.roles.length > 0) {
      // Validate that the specified roles exist
      const { valid: validRoles, invalid: invalidRoles } = 
        await this.roleValidationService.validateRolesExist(registerDto.roles);

      if (invalidRoles.length > 0) {
        throw new UnauthorizedException(`Invalid roles specified: ${invalidRoles.join(', ')}`);
      }

      // Assign the specified roles to the user
      for (const roleName of validRoles) {
        try {
          await this.rolesService.assignRole(fullUser.id, roleName);
        } catch (error) {
          // If there's an error assigning a role, continue with others
          console.warn(`Failed to assign role ${roleName} to user ${fullUser.id}:`, error);
        }
      }
      
      userRoles = validRoles;
    } else {
      // Ensure user has GUEST role if no roles specified
      userRoles = await this.ensureGuestRole(fullUser.id);
    }

    const tokens = await this.generateTokens(user);
    return {
      ...tokens,
      user: {
        ...fullUser,
        roles: userRoles,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.validatePassword(
      loginDto.email,
      loginDto.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Get additional user details from the database
    const fullUser = await this.prisma.users.findUnique({
      where: { email: loginDto.email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isVerified: true,
        isBlocked: true,
        isDisabledAccount: true,
        createdAt: true,
      },
    });

    if (!fullUser) {
      throw new UnauthorizedException('User not found');
    }

    if (fullUser.isBlocked || fullUser.isDisabledAccount) {
      throw new UnauthorizedException('Account is blocked or disabled');
    }

    const tokens = await this.generateTokens(user);

    // Get user roles
    const userRoles = await this.rolesService.getUserRoles(fullUser.id);

    return {
      ...tokens,
      user: {
        id: fullUser.id,
        email: fullUser.email,
        firstName: fullUser.firstName,
        lastName: fullUser.lastName,
        isVerified: fullUser.isVerified,
        createdAt: fullUser.createdAt,
        roles: userRoles,
      },
    };
  }

  private async ensureGuestRole(userId: string): Promise<string[]> {
    // Check if user already has roles
    let userRoles = await this.rolesService.getUserRoles(userId);

    // If user has no roles, assign default GUEST role (if it exists in database)
    if (userRoles.length === 0) {
      try {
        // Check if GUEST role exists in database before assigning
        const guestRoleExists = await this.rolesService.roleExists('GUEST');
        if (guestRoleExists) {
          await this.rolesService.assignRole(userId, 'GUEST');
          userRoles = ['GUEST'];
        } else {
          console.warn(
            'GUEST role not found in database - user will have no roles',
          );
        }
      } catch (error) {
        console.warn('Failed to assign GUEST role to user:', error.message);
      }
    }

    return userRoles;
  }

  private async generateTokens(
    user: User,
    deviceInfo?: { ipAddress?: string; userAgent?: string },
  ) {
    const payload = { sub: user.id, email: user.email };

    // Generate access token (short-lived)
    const access_token = this.jwtService.sign(payload);

    // Generate refresh token (long-lived, cryptographically secure)
    const refresh_token = crypto.randomBytes(32).toString('hex');

    // Calculate expiration times
    const accessTokenExpiresIn = process.env.JWT_EXPIRES_IN || '15m';
    const refreshTokenExpiresIn = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

    const accessExpiresAt = new Date();
    accessExpiresAt.setTime(
      accessExpiresAt.getTime() +
        this.parseExpirationTime(accessTokenExpiresIn),
    );

    const refreshExpiresAt = new Date();
    refreshExpiresAt.setTime(
      refreshExpiresAt.getTime() +
        this.parseExpirationTime(refreshTokenExpiresIn),
    );

    // Store refresh token in database
    await (this.prisma as any).refreshTokens.create({
      data: {
        token: refresh_token,
        userId: user.id,
        expiresAt: refreshExpiresAt,
        ipAddress: deviceInfo?.ipAddress,
        userAgent: deviceInfo?.userAgent,
      },
    });

    return {
      access_token,
      refresh_token,
      expires_at: accessExpiresAt,
    };
  }

  private parseExpirationTime(expiration: string): number {
    const match = expiration.match(/(\d+)([smhd])/);
    if (!match) return 15 * 60 * 1000; // Default 15 minutes

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return value * 1000;
    }
  }

  async loginWithGoogleToken(idToken: string) {
    console.log('ID Token:', idToken); // Debug log
    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new UnauthorizedException('Invalid Google token');
    }

    //Check if user exists, otherwise create
    let user = await this.prisma.users.findUnique({
      where: { email: payload.email },
    });

    if (!user) {
      user = await this.prisma.users.create({
        data: {
          email: payload.email,
          password: '', // No password for Google-authenticated users
          firstName: payload.given_name || '',
          lastName: payload.family_name || '',
          provider: 'google',
        },
      });

      // Assign default GUEST role to new Google user
      await this.ensureGuestRole(user.id);
    }

    // Generate tokens using consistent method
    const tokens = await this.generateTokens({
      id: user.id,
      email: user.email,
      password: user.password,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
    });

    // Get user roles
    const userRoles = await this.rolesService.getUserRoles(user.id);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        roles: userRoles,
      },
    };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refresh_token } = refreshTokenDto;

    // Find and validate refresh token
    const tokenRecord = await (this.prisma as any).refreshTokens.findUnique({
      where: { token: refresh_token },
      include: { Users: true },
    });

    if (
      !tokenRecord ||
      tokenRecord.isRevoked ||
      new Date() > tokenRecord.expiresAt
    ) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Check if user account is still active
    const user = await this.prisma.users.findUnique({
      where: { id: tokenRecord.userId },
    });

    if (!user || user.isBlocked || user.isDisabledAccount) {
      throw new UnauthorizedException('User account is blocked or disabled');
    }

    // Generate new access token
    const payload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload);

    // Calculate expiration time
    const accessTokenExpiresIn = process.env.JWT_EXPIRES_IN || '15m';
    const expires_at = new Date();
    expires_at.setTime(
      expires_at.getTime() + this.parseExpirationTime(accessTokenExpiresIn),
    );

    return {
      access_token,
      expires_at,
    };
  }

  async revokeRefreshToken(refreshToken: string, userId?: string) {
    const whereClause: any = { token: refreshToken };
    if (userId) {
      whereClause.userId = userId;
    }

    await (this.prisma as any).refreshTokens.updateMany({
      where: whereClause,
      data: { isRevoked: true },
    });
  }

  async revokeAllRefreshTokens(userId: string) {
    await (this.prisma as any).refreshTokens.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
  }

  async cleanupExpiredTokens() {
    await (this.prisma as any).refreshTokens.deleteMany({
      where: {
        OR: [{ expiresAt: { lt: new Date() } }, { isRevoked: true }],
      },
    });
  }

  async handleGoogleOAuthCallback(googleUser: any) {
    // Check if user exists, otherwise create
    let user = await this.prisma.users.findUnique({
      where: { email: googleUser.email },
    });

    if (!user) {
      user = await this.prisma.users.create({
        data: {
          email: googleUser.email,
          password: '', // No password for Google-authenticated users
          firstName: googleUser.firstName || '',
          lastName: googleUser.lastName || '',
          provider: 'google',
          providerId: googleUser.googleId,
        },
      });

      // Assign default GUEST role to new Google user
      await this.ensureGuestRole(user.id);
    }

    // Generate tokens using consistent method
    const tokens = await this.generateTokens({
      id: user.id,
      email: user.email,
      password: user.password,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
    });

    // Get user roles
    const userRoles = await this.rolesService.getUserRoles(user.id);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        roles: userRoles,
      },
    };
  }

  async verifyToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
