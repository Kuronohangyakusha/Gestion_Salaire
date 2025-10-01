import { PrismaClient } from '@prisma/client';
import type { Entreprise } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class EntrepriseRepository implements IRepository<Entreprise> {
  async findAll(): Promise<Entreprise[]> {
    return prisma.entreprise.findMany();
  }

  async findById(id: number): Promise<Entreprise | null> {
    return prisma.entreprise.findUnique({ where: { id } });
  }

  async create(data: Omit<Entreprise, 'id'>): Promise<Entreprise> {
    return prisma.entreprise.create({ data });
  }

  async update(id: number, data: Partial<Entreprise>): Promise<Entreprise> {
    return prisma.entreprise.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await prisma.entreprise.delete({ where: { id } });
  }
}