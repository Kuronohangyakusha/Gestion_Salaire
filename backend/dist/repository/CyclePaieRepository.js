import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class CyclePaieRepository {
    async findAll() {
        return prisma.cyclePaie.findMany({
            include: {
                bulletins: true,
                entreprise: true
            }
        });
    }
    async findById(id) {
        return prisma.cyclePaie.findUnique({
            where: { id },
            include: {
                bulletins: {
                    include: {
                        employe: true,
                        paiements: true
                    }
                },
                entreprise: true
            }
        });
    }
    async create(data) {
        return prisma.cyclePaie.create({
            data,
            include: {
                bulletins: true,
                entreprise: true
            }
        });
    }
    async update(id, data) {
        return prisma.cyclePaie.update({
            where: { id },
            data,
            include: {
                bulletins: true,
                entreprise: true
            }
        });
    }
    async delete(id) {
        await prisma.cyclePaie.delete({ where: { id } });
    }
    async findByEntreprise(entrepriseId) {
        return prisma.cyclePaie.findMany({
            where: { entrepriseId },
            include: {
                bulletins: {
                    include: {
                        employe: true,
                        paiements: true
                    }
                }
            },
            orderBy: { id: 'desc' }
        });
    }
    async findByAnneeMois(entrepriseId, annee, mois) {
        return prisma.cyclePaie.findFirst({
            where: {
                entrepriseId,
                annee,
                mois
            },
            include: {
                bulletins: {
                    include: {
                        employe: true,
                        paiements: true
                    }
                }
            }
        });
    }
}
//# sourceMappingURL=CyclePaieRepository.js.map