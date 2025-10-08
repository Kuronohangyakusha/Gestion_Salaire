import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class PaiementRepository {
    async findAll() {
        return prisma.paiement.findMany();
    }
    async findById(id) {
        return prisma.paiement.findUnique({
            where: { id },
            include: {
                bulletin: {
                    include: {
                        cycle: true,
                        employe: {
                            include: {
                                entreprise: true
                            }
                        }
                    }
                }
            }
        });
    }
    async create(data) {
        return prisma.paiement.create({ data });
    }
    async update(id, data) {
        return prisma.paiement.update({ where: { id }, data });
    }
    async delete(id) {
        await prisma.paiement.delete({ where: { id } });
    }
}
//# sourceMappingURL=PaiementRepository.js.map