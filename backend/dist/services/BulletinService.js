import { BulletinRepository } from '../repository/BulletinRepository.js';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class BulletinService {
    repository = new BulletinRepository();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data) {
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
    async update(id, data) {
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
    async delete(id) {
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
    async getByCycle(cycleId) {
        return this.repository.findByCycle(cycleId);
    }
    async getByEmploye(employeId) {
        return this.repository.findByEmploye(employeId);
    }
    async getUnpaidByCycle(cycleId) {
        return this.repository.findUnpaidByCycle(cycleId);
    }
    async getByEntreprise(entrepriseId) {
        return this.repository.findByEntreprise(entrepriseId);
    }
    async markAsPaid(bulletinId) {
        return this.repository.update(bulletinId, { statut: 'PAYE' });
    }
    async markAsPartiallyPaid(bulletinId) {
        return this.repository.update(bulletinId, { statut: 'PARTIEL' });
    }
}
//# sourceMappingURL=BulletinService.js.map