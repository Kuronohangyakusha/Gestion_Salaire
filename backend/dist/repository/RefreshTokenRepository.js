import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class RefreshTokenRepository {
    async create(data) {
        return prisma.refreshToken.create({ data });
    }
    async findByToken(token) {
        return prisma.refreshToken.findUnique({ where: { token } });
    }
    async delete(token) {
        await prisma.refreshToken.delete({ where: { token } });
    }
    async deleteByUserId(userId) {
        await prisma.refreshToken.deleteMany({ where: { userId } });
    }
}
//# sourceMappingURL=RefreshTokenRepository.js.map