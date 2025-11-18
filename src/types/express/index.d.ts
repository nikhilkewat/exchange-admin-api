import { Users } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: Users & { id: string; userId?: string; sub?: string };
    }
  }
}