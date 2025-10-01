import type { Bulletin } from '@prisma/client';
import { BulletinRepository } from '../repository/BulletinRepository.js';

export class BulletinService {
  private repository = new BulletinRepository();

  async getAll(): Promise<Bulletin[]> {
    return this.repository.findAll();
  }

  async getById(id: number): Promise<Bulletin | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Bulletin, 'id'>): Promise<Bulletin> {
    return this.repository.create(data);
  }

  async update(id: number, data: Partial<Bulletin>): Promise<Bulletin> {
    return this.repository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    return this.repository.delete(id);
  }

  async getByCycle(cycleId: number): Promise<Bulletin[]> {
    return this.repository.findByCycle(cycleId);
  }

  async getByEmploye(employeId: number): Promise<Bulletin[]> {
    return this.repository.findByEmploye(employeId);
  }

  async getUnpaidByCycle(cycleId: number): Promise<Bulletin[]> {
    return this.repository.findUnpaidByCycle(cycleId);
  }

  async getByEntreprise(entrepriseId: number): Promise<Bulletin[]> {
    return this.repository.findByEntreprise(entrepriseId);
  }

  async markAsPaid(bulletinId: number): Promise<Bulletin> {
    return this.repository.update(bulletinId, { statut: 'PAYE' });
  }

  async markAsPartiallyPaid(bulletinId: number): Promise<Bulletin> {
    return this.repository.update(bulletinId, { statut: 'PARTIEL' });
  }
}