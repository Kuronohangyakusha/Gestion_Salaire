import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class UtilisateurRepository {
    async findAll() {
        return prisma.utilisateur.findMany();
    }
    async findById(id) {
        return prisma.utilisateur.findUnique({ where: { id } });
    }
    async create(data) {
        return prisma.utilisateur.create({ data });
    }
    async update(id, data) {
        return prisma.utilisateur.update({ where: { id }, data });
    }
    async delete(id) {
        await prisma.utilisateur.delete({ where: { id } });
    }
    async findByEmail(email) {
        return prisma.utilisateur.findUnique({ where: { email } });
    }
}
//# sourceMappingURL=UtilisateurRepository.js.map