import type { Employe, Paiement } from '@prisma/client';
import { EmployeRepository } from '../repository/EmployeRepository.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EmployeService {
  private repository = new EmployeRepository();

  async getAll(): Promise<Employe[]> {
    return this.repository.findAll();
  }

  async getAllByEntreprise(entrepriseId: number): Promise<Employe[]> {
    return this.repository.findAllByEntreprise(entrepriseId);
  }

  async getFiltered(entrepriseId: number, filters: {
    nomComplet?: string;
    poste?: string;
    typeContrat?: string;
    actif?: boolean;
  }): Promise<Employe[]> {
    return this.repository.findFiltered(entrepriseId, filters);
  }

  async getByEntreprisePaginated(entrepriseId: number, page: number = 1, limit: number = 10, filters: {
    nomComplet?: string;
    poste?: string;
    typeContrat?: string;
    actif?: boolean;
  } = {}): Promise<{ employes: Employe[], total: number }> {
    return this.repository.findByEntreprisePaginated(entrepriseId, page, limit, filters);
  }

  async getById(id: number): Promise<Employe | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Employe, 'id'>): Promise<Employe> {
    return this.repository.create(data);
  }

  async update(id: number, data: Partial<Employe>): Promise<Employe> {
    return this.repository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    // Delete related bulletins and pointages first
    await prisma.bulletin.deleteMany({ where: { employeId: id } });
    await prisma.pointage.deleteMany({ where: { employeId: id } });

    return this.repository.delete(id);
  }

  async getPayments(employeId: number): Promise<Paiement[]> {
    return prisma.paiement.findMany({
      where: {
        bulletin: {
          employeId
        }
      },
      include: {
        bulletin: {
          include: {
            cycle: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });
  }
}