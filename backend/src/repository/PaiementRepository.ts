import { PrismaClient } from '@prisma/client';
import type { Paiement } from '@prisma/client';
import type { IRepository } from './Irepository.js';

const prisma = new PrismaClient();

export class PaiementRepository implements IRepository<Paiement> {
  async findAll(): Promise<Paiement[]> {
    return prisma.paiement.findMany();
  }

  async findById(id: number): Promise<Paiement | null> {
    return prisma.paiement.findUnique({
      where: { id },
      include: {
        bulletin: {
          include: {
            cycle: true,
            employe: {
              include: {
                entreprise: true
              }
            }
          }
        }
      }
    });
  }

  async create(data: Omit<Paiement, 'id'>): Promise<Paiement> {
    return prisma.paiement.create({ data });
  }

  async update(id: number, data: Partial<Paiement>): Promise<Paiement> {
    return prisma.paiement.update({ where: { id }, data });
  }

  async delete(id: number): Promise<void> {
    await prisma.paiement.delete({ where: { id } });
  }
}