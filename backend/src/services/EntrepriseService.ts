import { PrismaClient, Role } from '@prisma/client';
import type { Entreprise, Employe, Utilisateur, Paiement } from '@prisma/client';
import { EntrepriseRepository } from '../repository/EntrepriseRepository.js';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export class EntrepriseService {
  private repository = new EntrepriseRepository();

  async getAll(): Promise<Entreprise[]> {
    return this.repository.findAll();
  }

  async getById(id: number): Promise<Entreprise | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Entreprise, 'id'>, adminUser?: { email: string; motDePasse: string }): Promise<Entreprise> {
    // Normalize typePeriode to uppercase
    const normalizedData = {
      ...data,
      typePeriode: data.typePeriode ? data.typePeriode.toUpperCase() : data.typePeriode
    };

    const entreprise = await this.repository.create(normalizedData);
    if (adminUser) {
      const hashedPassword = await bcrypt.hash(adminUser.motDePasse, 10);
      await prisma.utilisateur.create({
        data: {
          email: adminUser.email,
          motDePasse: hashedPassword,
          role: Role.ADMIN,
          entrepriseId: entreprise.id,
        },
      });
    }
    return entreprise;
  }

  async update(id: number, data: Partial<Entreprise>): Promise<Entreprise> {
    // Normalize typePeriode to uppercase if provided
    const normalizedData = {
      ...data,
      typePeriode: data.typePeriode ? data.typePeriode.toUpperCase() : data.typePeriode
    };

    return this.repository.update(id, normalizedData);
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