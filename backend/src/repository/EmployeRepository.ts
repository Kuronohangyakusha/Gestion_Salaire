import { PrismaClient } from '@prisma/client';
import type { Employe } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class EmployeRepository implements IRepository<Employe> {
  async findAll(): Promise<Employe[]> {
    return prisma.employe.findMany();
  }

  async findAllByEntreprise(entrepriseId: number): Promise<Employe[]> {
    return prisma.employe.findMany({
      where: { entrepriseId }
    });
  }

  async findFiltered(entrepriseId: number, filters: {
    nomComplet?: string;
    poste?: string;
    typeContrat?: string;
    actif?: boolean;
  }): Promise<Employe[]> {
    const where: any = { entrepriseId };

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

  async findById(id: number): Promise<Employe | null> {
    return prisma.employe.findUnique({ where: { id } });
  }

  async create(data: Omit<Employe, 'id'>): Promise<Employe> {
    return prisma.employe.create({ data });
  }

  async update(id: number, data: Partial<Employe>): Promise<Employe> {
    return prisma.employe.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await prisma.employe.delete({ where: { id } });
  }

  async findByEntreprisePaginated(entrepriseId: number, page: number = 1, limit: number = 10, filters: {
    nomComplet?: string;
    poste?: string;
    typeContrat?: string;
    actif?: boolean;
  } = {}): Promise<{ employes: Employe[], total: number }> {
    const skip = (page - 1) * limit;
    const where: any = { entrepriseId };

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

    const [employes, total] = await Promise.all([
      prisma.employe.findMany({
        where,
        include: {
          entreprise: true
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.employe.count({ where })
    ]);

    return { employes, total };
  }
}