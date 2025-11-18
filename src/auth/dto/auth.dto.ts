import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional, IsArray } from 'class-validator';

export class UserResponseDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'Unique user identifier',
  })
  id: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  email: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
    required: false,
  })
  firstName?: string;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
    required: false,
  })
  lastName?: string;

  @ApiProperty({
    example: ['GUEST'],
    description: 'User roles - dynamic array of role names from database',
    isArray: true,
    type: String,
  })
  roles?: string[];

  @ApiProperty({
    example: 'NOTREADY',
    description: 'User verification status',
    enum: ['PENDING', 'APPROVED', 'NOTREADY', 'REJECTED'],
  })
  isVerified?: string;

  @ApiProperty({
    example: '2025-01-16T10:30:00.000Z',
    description: 'Account creation timestamp',
  })
  createdAt?: Date;
}

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT access token for authentication (short-lived)',
  })
  access_token: string;

  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description:
      'JWT refresh token for obtaining new access tokens (long-lived)',
  })
  refresh_token: string;

  @ApiProperty({
    type: UserResponseDto,
    description: 'User profile information',
  })
  user: UserResponseDto;

  @ApiProperty({
    example: '2025-01-16T11:30:00.000Z',
    description: 'Access token expiration timestamp',
  })
  expires_at: Date;
}

export class ProfileResponseDto {
  @ApiProperty({
    example: 'uuid-v4-string',
    description: 'User ID',
  })
  userId: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  email: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
    required: false,
  })
  firstName?: string;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
    required: false,
  })
  lastName?: string;

  @ApiProperty({
    example: ['GUEST'],
    description: 'User roles - dynamic from database',
    isArray: true,
    type: String,
  })
  roles?: string[];
}

export class LoginDto {
  @ApiProperty({
    example: 'test@example.com',
    description: 'User email address',
    required: true,
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({
    example: 'password123',
    description: 'User password',
    minLength: 6,
    required: true,
  })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
}

export class RegisterDto {
  @ApiProperty({
    example: 'newuser@example.com',
    description: 'User email address',
    required: true,
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({
    example: 'strongpassword',
    description: 'User password (minimum 6 characters)',
    minLength: 6,
    required: true,
  })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'First name must be a string' })
  firstName?: string;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Last name must be a string' })
  lastName?: string;

  @ApiProperty({
    example: ['ADMIN'],
    description: 'Roles to assign to the user during registration (optional)',
    required: false,
    isArray: true,
    type: String,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];
}

export class GoogleTokenDto {
  @ApiProperty({
    description: 'The id_token received from Google after user login',
    example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...',
    required: true,
  })
  @IsString({ message: 'ID token must be a string' })
  idToken: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'The refresh token received during login',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    required: true,
  })
  @IsString({ message: 'Refresh token must be a string' })
  refresh_token: string;
}

export class TokenResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'New JWT access token',
  })
  access_token: string;

  @ApiProperty({
    example: '2025-01-16T11:30:00.000Z',
    description: 'Access token expiration timestamp',
  })
  expires_at: Date;
}
