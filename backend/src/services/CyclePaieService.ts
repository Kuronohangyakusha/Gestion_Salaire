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

    // Get cycle info for date range
    const cycle = await this.repository.findById(cycleId);
    if (!cycle) return;

    const year = cycle.annee;
    const month = cycle.mois;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // Last day of month

    for (const employee of activeEmployees) {
      let brut = employee.montantBase;
      let joursTravailles: number | null = null;

      if (employee.typeContrat === 'JOURNALIER') {
        // Calculate days worked for journalier employees
        const attendances = await prisma.pointage.findMany({
          where: {
            employeId: employee.id,
            date: {
              gte: startDate,
              lte: endDate
            },
            statut: 'PRESENT'
          }
        });

        joursTravailles = attendances.length;
        brut = employee.montantBase * joursTravailles; // montantBase is daily rate
      } else if (employee.typeContrat === 'HONORAIRE') {
        // Calculate hours worked for honoraire employees
        const attendances = await prisma.pointage.findMany({
          where: {
            employeId: employee.id,
            date: {
              gte: startDate,
              lte: endDate
            },
            heureArrivee: { not: null },
            heureDepart: { not: null }
          }
        });

        let totalHours = 0;
        for (const attendance of attendances) {
          if (attendance.heureArrivee && attendance.heureDepart) {
            const hoursWorked = (attendance.heureDepart.getTime() - attendance.heureArrivee.getTime()) / (1000 * 60 * 60);
            totalHours += hoursWorked;
          }
        }

        brut = employee.montantBase * totalHours; // montantBase is hourly rate
        joursTravailles = Math.round(totalHours * 10) / 10; // Store as decimal for hours
      }

      const bulletinData = {
        brut,
        deductions: 0, // Could be calculated based on employee data
        netAPayer: brut, // Simplified calculation
        statut: 'EN_ATTENTE' as const,
        employeId: employee.id,
        cycleId: cycleId,
        joursTravailles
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

  async regenerateBulletins(cycleId: number): Promise<CyclePaie> {
    // Get the cycle
    const cycle = await this.repository.findById(cycleId);
    if (!cycle) {
      throw new Error('Cycle de paie non trouvé');
    }

    if (cycle.statut === 'CLOTURE') {
      throw new Error('Impossible de régénérer les bulletins : le cycle est clôturé');
    }

    // Get existing bulletins for this cycle
    const existingBulletins = await this.bulletinRepository.findByCycle(cycleId);
    const existingEmployeeIds = existingBulletins.map(b => b.employeId);

    // Get all active employees for this entreprise
    const employees = await this.employeService.getAllByEntreprise(cycle.entrepriseId);
    const activeEmployees = employees.filter(emp => emp.actif);

    // Find employees who don't have bulletins yet
    const missingEmployees = activeEmployees.filter(emp => !existingEmployeeIds.includes(emp.id));

    if (missingEmployees.length === 0) {
      throw new Error('Tous les employés ont déjà des bulletins pour ce cycle');
    }

    // Generate bulletins for missing employees
    const year = cycle.annee;
    const month = cycle.mois;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // Last day of month

    for (const employee of missingEmployees) {
      let brut = employee.montantBase;
      let joursTravailles: number | null = null;

      if (employee.typeContrat === 'JOURNALIER') {
        // Calculate days worked for journalier employees
        const attendances = await prisma.pointage.findMany({
          where: {
            employeId: employee.id,
            date: {
              gte: startDate,
              lte: endDate
            },
            statut: 'PRESENT'
          }
        });

        joursTravailles = attendances.length;
        brut = employee.montantBase * joursTravailles; // montantBase is daily rate
      } else if (employee.typeContrat === 'HONORAIRE') {
        // Calculate hours worked for honoraire employees
        const attendances = await prisma.pointage.findMany({
          where: {
            employeId: employee.id,
            date: {
              gte: startDate,
              lte: endDate
            },
            heureArrivee: { not: null },
            heureDepart: { not: null }
          }
        });

        let totalHours = 0;
        for (const attendance of attendances) {
          if (attendance.heureArrivee && attendance.heureDepart) {
            const hoursWorked = (attendance.heureDepart.getTime() - attendance.heureArrivee.getTime()) / (1000 * 60 * 60);
            totalHours += hoursWorked;
          }
        }

        brut = employee.montantBase * totalHours; // montantBase is hourly rate
        joursTravailles = Math.round(totalHours * 10) / 10; // Store as decimal for hours
      }

      const bulletinData = {
        brut,
        deductions: 0, // Could be calculated based on employee data
        netAPayer: brut, // Simplified calculation
        statut: 'EN_ATTENTE' as const,
        employeId: employee.id,
        cycleId: cycleId,
        joursTravailles
      };

      await prisma.bulletin.create({ data: bulletinData });
    }

    // Return updated cycle with all bulletins
    const updatedCycle = await this.repository.findById(cycleId);
    if (!updatedCycle) {
      throw new Error('Erreur lors de la récupération du cycle mis à jour');
    }
    return updatedCycle;
  }
}