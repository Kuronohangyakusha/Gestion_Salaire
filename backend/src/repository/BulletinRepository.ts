import { PrismaClient } from '@prisma/client';
import type { Bulletin } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class BulletinRepository implements IRepository<Bulletin> {
  async findAll(): Promise<Bulletin[]> {
    return prisma.bulletin.findMany({
      include: {
        employe: true,
        cycle: true,
        paiements: true
      }
    });
  }

  async findById(id: number): Promise<Bulletin | null> {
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

  async create(data: Omit<Bulletin, 'id'>): Promise<Bulletin> {
    return prisma.bulletin.create({
      data,
      include: {
        employe: true,
        cycle: true,
        paiements: true
      }
    });
  }

  async update(id: number, data: Partial<Bulletin>): Promise<Bulletin> {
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

  async delete(id: number): Promise<void> {
    await prisma.bulletin.delete({ where: { id } });
  }

  async findByCycle(cycleId: number): Promise<Bulletin[]> {
    return prisma.bulletin.findMany({
      where: { cycleId },
      include: {
        employe: true,
        paiements: true
      },
      orderBy: { employe: { nomComplet: 'asc' } }
    });
  }

  async findByEmploye(employeId: number): Promise<Bulletin[]> {
    return prisma.bulletin.findMany({
      where: { employeId },
      include: {
        cycle: true,
        paiements: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findUnpaidByCycle(cycleId: number): Promise<Bulletin[]> {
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

  async findByEntreprise(entrepriseId: number): Promise<Bulletin[]> {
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