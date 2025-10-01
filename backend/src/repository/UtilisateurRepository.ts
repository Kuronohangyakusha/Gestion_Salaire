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
}