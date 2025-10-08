import type { Utilisateur } from '@prisma/client';
import { PrismaClient } from '@prisma/client';
import { UtilisateurRepository } from '../repository/UtilisateurRepository.js';

const prisma = new PrismaClient();

export class UtilisateurService {
  private repository = new UtilisateurRepository();

  async getAll(): Promise<Utilisateur[]> {
    return this.repository.findAll();
  }

  async getById(id: number): Promise<Utilisateur | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Utilisateur, 'id'>): Promise<Utilisateur> {
    return this.repository.create(data);
  }

  async update(id: number, data: Partial<Utilisateur>): Promise<Utilisateur> {
    return this.repository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    // Delete related refresh tokens first
    await prisma.refreshToken.deleteMany({ where: { userId: id } });

    return this.repository.delete(id);
  }

  async getByEntreprisePaginated(entrepriseId: number, page: number = 1, limit: number = 10, filters: {
    email?: string;
    prenom?: string;
    nom?: string;
    role?: string;
  } = {}): Promise<{ utilisateurs: Utilisateur[], total: number }> {
    return this.repository.findByEntreprisePaginated(entrepriseId, page, limit, filters);
  }
}