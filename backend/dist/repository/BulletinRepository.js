import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class BulletinRepository {
    async findAll() {
        return prisma.bulletin.findMany({
            include: {
                employe: true,
                cycle: true,
                paiements: true
            }
        });
    }
    async findById(id) {
        return prisma.bulletin.findUnique({
            where: { id },
            include: {
                employe: {
                    include: {
                        entreprise: true
                    }
                },
                cycle: true,
                paiements: true
            }
        });
    }
    async create(data) {
        return prisma.bulletin.create({
            data,
            include: {
                employe: true,
                cycle: true,
                paiements: true
            }
        });
    }
    async update(id, data) {
        return prisma.bulletin.update({
            where: { id },
            data,
            include: {
                employe: true,
                cycle: true,
                paiements: true
            }
        });
    }
    async delete(id) {
        await prisma.bulletin.delete({ where: { id } });
    }
    async findByCycle(cycleId) {
        return prisma.bulletin.findMany({
            where: { cycleId },
            include: {
                employe: true,
                paiements: true
            },
            orderBy: { employe: { nomComplet: 'asc' } }
        });
    }
    async findByEmploye(employeId) {
        return prisma.bulletin.findMany({
            where: { employeId },
            include: {
                cycle: true,
                paiements: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findUnpaidByCycle(cycleId) {
        return prisma.bulletin.findMany({
            where: {
                cycleId,
                statut: { not: 'PAYE' }
            },
            include: {
                employe: true,
                paiements: true
            }
        });
    }
    async findByEntreprise(entrepriseId) {
        return prisma.bulletin.findMany({
            where: {
                employe: {
                    entrepriseId
                }
            },
            include: {
                employe: true,
                cycle: true,
                paiements: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}
//# sourceMappingURL=BulletinRepository.js.map