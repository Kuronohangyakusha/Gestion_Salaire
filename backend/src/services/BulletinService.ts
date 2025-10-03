import type { Bulletin } from '@prisma/client';
import { BulletinRepository } from '../repository/BulletinRepository.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class BulletinService {
  private repository = new BulletinRepository();

  async getAll(): Promise<Bulletin[]> {
    return this.repository.findAll();
  }

  async getById(id: number): Promise<Bulletin | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Bulletin, 'id'>): Promise<Bulletin> {
    // Récupérer les informations de l'employé
    const employe = await prisma.employe.findUnique({
      where: { id: data.employeId },
      include: { entreprise: true }
    });

    if (!employe) {
      throw new Error('Employé non trouvé');
    }

    let brut = data.brut;
    let joursTravailles = data.joursTravailles || 0;

    // Pour les employés journaliers, calculer le salaire basé sur les jours de présence
    if (employe.typeContrat === 'JOURNALIER') {
      // Compter les jours de présence dans ce cycle
      const pointages = await prisma.pointage.findMany({
        where: {
          employeId: data.employeId,
          entrepriseId: employe.entrepriseId,
          statut: 'PRESENT'
        }
      });

      // Filtrer par cycle (mois/année)
      const cycle = await prisma.cyclePaie.findUnique({
        where: { id: data.cycleId }
      });

      if (cycle) {
        const cyclePointages = pointages.filter(pointage => {
          const pointageDate = new Date(pointage.date);
          return pointageDate.getMonth() + 1 === cycle.mois &&
                 pointageDate.getFullYear() === cycle.annee;
        });

        joursTravailles = cyclePointages.length;
        // Salaire = taux journalier × jours travaillés
        brut = employe.montantBase * joursTravailles;
      }
    }

    // Calculate deductions (10% of gross)
    const deductions = brut * 0.1;
    const netAPayer = brut - deductions;

    return this.repository.create({
      ...data,
      brut,
      deductions,
      netAPayer,
      joursTravailles
    });
  }

  async update(id: number, data: Partial<Bulletin>): Promise<Bulletin> {
    // Vérifier si le bulletin appartient à un cycle clôturé
    const bulletin = await this.repository.findById(id);
    if (!bulletin) {
      throw new Error('Bulletin non trouvé');
    }

    // Vérifier le statut du cycle
    const cycle = await prisma.cyclePaie.findUnique({
      where: { id: bulletin.cycleId }
    });

    if (cycle && cycle.statut === 'CLOTURE') {
      throw new Error('Impossible de modifier un bulletin d\'un cycle clôturé');
    }

    return this.repository.update(id, data);
  }

  async delete(id: number): Promise<void> {
    // Vérifier si le bulletin appartient à un cycle clôturé
    const bulletin = await this.repository.findById(id);
    if (!bulletin) {
      throw new Error('Bulletin non trouvé');
    }

    // Vérifier le statut du cycle
    const cycle = await prisma.cyclePaie.findUnique({
      where: { id: bulletin.cycleId }
    });

    if (cycle && cycle.statut === 'CLOTURE') {
      throw new Error('Impossible de supprimer un bulletin d\'un cycle clôturé');
    }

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