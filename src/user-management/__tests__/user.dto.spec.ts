import { UserManagementResponseDto } from '../dto/user.dto';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

describe('UserManagementResponseDto', () => {
  it('should validate a complete user response', async () => {
    const userData: UserManagementResponseDto = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
      country: 'United States',
      city: 'New York',
      isBlocked: false,
      isDisabledAccount: false,
      isVerified: 'APPROVED',
      createdAt: new Date('2025-01-16T10:30:00.000Z'),
      updatedAt: new Date('2025-01-16T15:45:00.000Z'),
      docSubmissionDate: new Date('2025-01-15T10:30:00.000Z'),
      kycPendingDays: undefined,
      roles: ['USER', 'ADMIN'],
      roleCount: 2,
      accountStatus: 'Active',
      provider: 'google',
      providerId: '987654321',
      referralCode: 'REF123456',
      dateOfBirth: '1990-01-01',
      acceptedTerms: true,
      mfaEnabled: false,
      mfaSecret: undefined,
      idProofBack: 'id_proof_back_url',
      idProofFront: 'id_proof_front_url',
      profilePicture: 'profile_picture_url',
      selfiePicture: 'selfie_picture_url',
      pinCode: '123456',
      docType: 'PASSPORT',
      rejectionReason: undefined,
      disabledAccountAt: undefined,
    };

    const userDto = plainToClass(UserManagementResponseDto, userData);
    const errors = await validate(userDto);

    expect(errors.length).toBe(0);
    expect(userDto).toEqual(userData);
  });

  it('should validate a minimal user response', async () => {
    const userData: UserManagementResponseDto = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: 'test@example.com',
      firstName: undefined,
      lastName: undefined,
      phone: undefined,
      country: undefined,
      city: undefined,
      isBlocked: false,
      isDisabledAccount: false,
      isVerified: 'NOTREADY',
      createdAt: new Date('2025-01-16T10:30:00.000Z'),
      updatedAt: undefined,
      docSubmissionDate: new Date('2025-01-16T10:30:00.000Z'),
      kycPendingDays: undefined,
      roles: [],
      roleCount: 0,
      accountStatus: 'Active',
      provider: undefined,
      providerId: undefined,
      referralCode: undefined,
      dateOfBirth: undefined,
      acceptedTerms: undefined,
      mfaEnabled: undefined,
      mfaSecret: undefined,
      idProofBack: undefined,
      idProofFront: undefined,
      profilePicture: undefined,
      selfiePicture: undefined,
      pinCode: undefined,
      docType: undefined,
      rejectionReason: undefined,
      disabledAccountAt: undefined,
    };

    const userDto = plainToClass(UserManagementResponseDto, userData);
    const errors = await validate(userDto);

    expect(errors.length).toBe(0);
    expect(userDto).toEqual(userData);
  });
});