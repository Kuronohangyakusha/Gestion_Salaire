import { PrismaClient } from '@prisma/client';
import type { CyclePaie } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class CyclePaieRepository implements IRepository<CyclePaie> {
  async findAll(): Promise<CyclePaie[]> {
    return prisma.cyclePaie.findMany({
      include: {
        bulletins: true,
        entreprise: true
      }
    });
  }

  async findById(id: number): Promise<CyclePaie | null> {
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

  async create(data: Omit<CyclePaie, 'id'>): Promise<CyclePaie> {
    return prisma.cyclePaie.create({
      data,
      include: {
        bulletins: true,
        entreprise: true
      }
    });
  }

  async update(id: number, data: Partial<CyclePaie>): Promise<CyclePaie> {
    return prisma.cyclePaie.update({
      where: { id },
      data,
      include: {
        bulletins: true,
        entreprise: true
      }
    });
  }

  async delete(id: number): Promise<void> {
    await prisma.cyclePaie.delete({ where: { id } });
  }

  async findByEntreprise(entrepriseId: number): Promise<CyclePaie[]> {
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

  async findByAnneeMois(entrepriseId: number, annee: number, mois: number): Promise<CyclePaie | null> {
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