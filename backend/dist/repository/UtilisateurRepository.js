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
    async findByEntreprisePaginated(entrepriseId, page = 1, limit = 10, filters = {}) {
        const skip = (page - 1) * limit;
        const where = { entrepriseId };
        if (filters.email) {
            where.email = { contains: filters.email, mode: 'insensitive' };
        }
        if (filters.prenom) {
            where.prenom = { contains: filters.prenom, mode: 'insensitive' };
        }
        if (filters.nom) {
            where.nom = { contains: filters.nom, mode: 'insensitive' };
        }
        if (filters.role) {
            where.role = filters.role;
        }
        const [utilisateurs, total] = await Promise.all([
            prisma.utilisateur.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma.utilisateur.count({ where })
        ]);
        return { utilisateurs, total };
    }
}
//# sourceMappingURL=UtilisateurRepository.js.map