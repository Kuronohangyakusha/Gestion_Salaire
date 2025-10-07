import { PrismaClient } from '@prisma/client';
import type { Utilisateur } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class UtilisateurRepository implements IRepository<Utilisateur> {
  async findAll(): Promise<Utilisateur[]> {
    return prisma.utilisateur.findMany();
  }

  async findById(id: number): Promise<Utilisateur | null> {
    return prisma.utilisateur.findUnique({ where: { id } });
  }

  async create(data: Omit<Utilisateur, 'id'>): Promise<Utilisateur> {
    return prisma.utilisateur.create({ data });
  }

  async update(id: number, data: Partial<Utilisateur>): Promise<Utilisateur> {
    return prisma.utilisateur.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await prisma.utilisateur.delete({ where: { id } });
  }

  async findByEmail(email: string): Promise<Utilisateur | null> {
    return prisma.utilisateur.findUnique({ where: { email } });
  }

  async findByEntreprisePaginated(entrepriseId: number, page: number = 1, limit: number = 10, filters: {
    email?: string;
    prenom?: string;
    nom?: string;
    role?: string;
  } = {}): Promise<{ utilisateurs: Utilisateur[], total: number }> {
    const skip = (page - 1) * limit;
    const where: any = { entrepriseId };

    if (filters.email) {
      where.email = { contains: filters.email, mode: 'insensitive' };
    }
    if (filters.prenom) {
      where.prenom = { contains: filters.prenom, mode: 'insensitive' };
    }
    if (filters.nom) {
      where.nom = { contains: filters.nom, mode: 'insensitive' };
    }
    if (filters.role) {
      where.role = filters.role;
    }

    const [utilisateurs, total] = await Promise.all([
      prisma.utilisateur.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.utilisateur.count({ where })
    ]);

    return { utilisateurs, total };
  }
}