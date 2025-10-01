import { PrismaClient } from '@prisma/client';
import type { RefreshToken } from '@prisma/client';

const prisma = new PrismaClient();

export class RefreshTokenRepository {
  async create(data: Omit<RefreshToken, 'id'>): Promise<RefreshToken> {
    return prisma.refreshToken.create({ data });
  }

  async findByToken(token: string): Promise<RefreshToken | null> {
    return prisma.refreshToken.findUnique({ where: { token } });
  }

  async delete(token: string): Promise<void> {
    await prisma.refreshToken.delete({ where: { token } });
  }

  async deleteByUserId(userId: number): Promise<void> {
    await prisma.refreshToken.deleteMany({ where: { userId } });
  }
}