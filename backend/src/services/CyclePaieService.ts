import type { CyclePaie, Employe } from '@prisma/client';
import { PrismaClient } from '@prisma/client';
import { CyclePaieRepository } from '../repository/CyclePaieRepository.js';
import { BulletinRepository } from '../repository/BulletinRepository.js';
import { EmployeService } from './EmployeService.js';

const prisma = new PrismaClient();

export class CyclePaieService {
  private repository = new CyclePaieRepository();
  private bulletinRepository = new BulletinRepository();
  private employeService = new EmployeService();

  async getAll(): Promise<CyclePaie[]> {
    return this.repository.findAll();
  }

  async getById(id: number): Promise<CyclePaie | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<CyclePaie, 'id'>): Promise<CyclePaie> {
    // Check if cycle already exists for this month/year
    const existingCycle = await this.repository.findByAnneeMois(data.entrepriseId, data.annee, data.mois);
    if (existingCycle) {
      throw new Error('Un cycle de paie existe déjà pour cette période');
    }

    const cycle = await this.repository.create(data);

    // Generate bulletins for all active employees
    await this.generateBulletinsForCycle(cycle.id, data.entrepriseId);

    return cycle;
  }

  async update(id: number, data: Partial<CyclePaie>): Promise<CyclePaie> {
    return this.repository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    // Delete all associated bulletins first
    const bulletins = await this.bulletinRepository.findByCycle(id);
    for (const bulletin of bulletins) {
      await this.bulletinRepository.delete(bulletin.id);
    }

    await this.repository.delete(id);
  }

  async getByEntreprise(entrepriseId: number): Promise<CyclePaie[]> {
    return this.repository.findByEntreprise(entrepriseId);
  }

  private async generateBulletinsForCycle(cycleId: number, entrepriseId: number): Promise<void> {
    const employees = await this.employeService.getAllByEntreprise(entrepriseId);
    const activeEmployees = employees.filter(emp => emp.actif);

    for (const employee of activeEmployees) {
      const bulletinData = {
        brut: employee.montantBase,
        deductions: 0, // Could be calculated based on employee data
        netAPayer: employee.montantBase, // Simplified calculation
        statut: 'EN_ATTENTE' as const,
        employeId: employee.id,
        cycleId: cycleId,
        joursTravailles: null
      };

      await prisma.bulletin.create({ data: bulletinData });
    }
  }

  async generateBulletins(cycleId: number): Promise<CyclePaie> {
    // Get the cycle to check its status and entreprise
    const cycle = await this.repository.findById(cycleId);
    if (!cycle) {
      throw new Error('Cycle de paie non trouvé');
    }

    if (cycle.statut !== 'BROUILLON') {
      throw new Error('Impossible de générer des bulletins : le cycle n\'est pas en brouillon');
    }

    // Check if bulletins already exist
    const existingBulletins = await this.bulletinRepository.findByCycle(cycleId);
    if (existingBulletins.length > 0) {
      throw new Error('Des bulletins existent déjà pour ce cycle');
    }

    // Generate bulletins for all active employees
    await this.generateBulletinsForCycle(cycleId, cycle.entrepriseId);

    // Return updated cycle with bulletins
    const updatedCycle = await this.repository.findById(cycleId);
    if (!updatedCycle) {
      throw new Error('Erreur lors de la récupération du cycle mis à jour');
    }
    return updatedCycle;
  }

  async closeCycle(cycleId: number): Promise<CyclePaie> {
    // Check if all bulletins are paid
    const unpaidBulletins = await this.bulletinRepository.findUnpaidByCycle(cycleId);
    if (unpaidBulletins.length > 0) {
      throw new Error('Impossible de clôturer le cycle : tous les bulletins doivent être payés');
    }

    return this.repository.update(cycleId, { statut: 'CLOTURE' });
  }
}