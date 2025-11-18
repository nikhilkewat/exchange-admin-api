import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from '../dto/auth.dto';
import * as bcrypt from 'bcrypt';

export type User = {
  id: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(registerDto: RegisterDto): Promise<User> {
    const { email, password, firstName, lastName } = registerDto;
    const hashed = await bcrypt.hash(password, 10);
    const user = await this.prisma.users.create({
      data: {
        email,
        password: hashed,
        firstName: firstName || '',
        lastName: lastName || '',
      },
    });
    return {
      id: user.id,
      email: user.email,
      password: user.password,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.users.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      password: user.password,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
    };
  }

  async validatePassword(email: string, pass: string): Promise<User | null> {
    const user = await this.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      return user;
    }
    return null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      password: user.password,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
    };
  }
}
