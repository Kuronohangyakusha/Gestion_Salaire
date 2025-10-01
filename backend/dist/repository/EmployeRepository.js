import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class EmployeRepository {
    async findAll() {
        return prisma.employe.findMany();
    }
    async findAllByEntreprise(entrepriseId) {
        return prisma.employe.findMany({
            where: { entrepriseId }
        });
    }
    async findFiltered(entrepriseId, filters) {
        const where = { entrepriseId };
        if (filters.nomComplet) {
            where.nomComplet = { contains: filters.nomComplet, mode: 'insensitive' };
        }
        if (filters.poste) {
            where.poste = { contains: filters.poste, mode: 'insensitive' };
        }
        if (filters.typeContrat) {
            where.typeContrat = filters.typeContrat;
        }
        if (filters.actif !== undefined) {
            where.actif = filters.actif;
        }
        return prisma.employe.findMany({ where });
    }
    async findById(id) {
        return prisma.employe.findUnique({ where: { id } });
    }
    async create(data) {
        return prisma.employe.create({ data });
    }
    async update(id, data) {
        return prisma.employe.update({ where: { id }, data });
    }
    async delete(id) {
        await prisma.employe.delete({ where: { id } });
    }
}
//# sourceMappingURL=EmployeRepository.js.map