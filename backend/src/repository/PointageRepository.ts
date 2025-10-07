import { PrismaClient } from '@prisma/client';
import type { Pointage } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class PointageRepository implements IRepository<Pointage> {
  async findAll(): Promise<Pointage[]> {
    return prisma.pointage.findMany({
      include: {
        employe: true,
        entreprise: true
      }
    });
  }

  async findById(id: number): Promise<Pointage | null> {
    return prisma.pointage.findUnique({
      where: { id },
      include: {
        employe: true,
        entreprise: true
      }
    });
  }

  async create(data: Omit<Pointage, 'id'>): Promise<Pointage> {
    return prisma.pointage.create({
      data,
      include: {
        employe: true,
        entreprise: true
      }
    });
  }

  async update(id: number, data: Partial<Pointage>): Promise<Pointage> {
    return prisma.pointage.update({
      where: { id },
      data,
      include: {
        employe: true,
        entreprise: true
      }
    });
  }

  async delete(id: number): Promise<void> {
    await prisma.pointage.delete({ where: { id } });
  }

  async findByEmploye(employeId: number): Promise<Pointage[]> {
    return prisma.pointage.findMany({
      where: { employeId },
      include: {
        employe: true,
        entreprise: true
      },
      orderBy: { date: 'desc' }
    });
  }

  async findByEntreprise(entrepriseId: number): Promise<Pointage[]> {
    return prisma.pointage.findMany({
      where: { entrepriseId },
      include: {
        employe: true,
        entreprise: true
      },
      orderBy: { date: 'desc' }
    });
  }

  async findByEntreprisePaginated(entrepriseId: number, page: number = 1, limit: number = 5): Promise<{ pointages: Pointage[], total: number }> {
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

  async findByDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Pointage[]> {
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

  async checkTodayAttendance(employeId: number, date: Date): Promise<Pointage | null> {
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