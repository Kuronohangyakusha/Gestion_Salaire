import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class EntrepriseRepository {
    async findAll() {
        return prisma.entreprise.findMany();
    }
    async findById(id) {
        return prisma.entreprise.findUnique({ where: { id } });
    }
    async create(data) {
        return prisma.entreprise.create({ data });
    }
    async update(id, data) {
        return prisma.entreprise.update({ where: { id }, data });
    }
    async delete(id) {
        await prisma.entreprise.delete({ where: { id } });
    }
}
//# sourceMappingURL=EntrepriseRepository.js.map