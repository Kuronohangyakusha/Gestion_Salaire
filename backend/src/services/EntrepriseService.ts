import { PrismaClient } from '@prisma/client';
import type { Entreprise, Employe, Utilisateur, Paiement } from '@prisma/client';
import { EntrepriseRepository } from '../repository/EntrepriseRepository.js';

const prisma = new PrismaClient();

export class EntrepriseService {
  private repository = new EntrepriseRepository();

  async getAll(): Promise<Entreprise[]> {
    return this.repository.findAll();
  }

  async getById(id: number): Promise<Entreprise | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Entreprise, 'id'>): Promise<Entreprise> {
    return this.repository.create(data);
  }

  async update(id: number, data: Partial<Entreprise>): Promise<Entreprise> {
    return this.repository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    return this.repository.delete(id);
  }

  // Additional methods for retrieving enterprise data
  async getEmployees(entrepriseId: number): Promise<Employe[]> {
    return prisma.employe.findMany({ where: { entrepriseId } });
  }

  async getUsers(entrepriseId: number): Promise<Utilisateur[]> {
    return prisma.utilisateur.findMany({ where: { entrepriseId } });
  }

  async getPayments(entrepriseId: number): Promise<Paiement[]> {
    return prisma.paiement.findMany({
      where: {
        bulletin: {
          employe: {
            entrepriseId
          }
        }
      }
    });
  }
}