import type { Utilisateur } from '@prisma/client';
import { UtilisateurRepository } from '../repository/UtilisateurRepository.js';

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
    return this.repository.delete(id);
  }
}