import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class PointageRepository {
    async findAll() {
        return prisma.pointage.findMany({
            include: {
                employe: true,
                entreprise: true
            }
        });
    }
    async findById(id) {
        return prisma.pointage.findUnique({
            where: { id },
            include: {
                employe: true,
                entreprise: true
            }
        });
    }
    async create(data) {
        return prisma.pointage.create({
            data,
            include: {
                employe: true,
                entreprise: true
            }
        });
    }
    async update(id, data) {
        return prisma.pointage.update({
            where: { id },
            data,
            include: {
                employe: true,
                entreprise: true
            }
        });
    }
    async delete(id) {
        await prisma.pointage.delete({ where: { id } });
    }
    async findByEmploye(employeId) {
        return prisma.pointage.findMany({
            where: { employeId },
            include: {
                employe: true,
                entreprise: true
            },
            orderBy: { date: 'desc' }
        });
    }
    async findByEntreprise(entrepriseId) {
        return prisma.pointage.findMany({
            where: { entrepriseId },
            include: {
                employe: true,
                entreprise: true
            },
            orderBy: { date: 'desc' }
        });
    }
    async findByEntreprisePaginated(entrepriseId, page = 1, limit = 5) {
        const skip = (page - 1) * limit;
        const [pointages, total] = await Promise.all([
            prisma.pointage.findMany({
                where: { entrepriseId },
                include: {
                    employe: true,
                    entreprise: true
                },
                orderBy: { date: 'desc' },
                skip,
                take: limit
            }),
            prisma.pointage.count({
                where: { entrepriseId }
            })
        ]);
        return { pointages, total };
    }
    async findByDateRange(entrepriseId, startDate, endDate) {
        return prisma.pointage.findMany({
            where: {
                entrepriseId,
                date: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                employe: true,
                entreprise: true
            },
            orderBy: { date: 'desc' }
        });
    }
    async checkTodayAttendance(employeId, date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        return prisma.pointage.findFirst({
            where: {
                employeId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            include: {
                employe: true,
                entreprise: true
            }
        });
    }
}
//# sourceMappingURL=PointageRepository.js.map