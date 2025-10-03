import { PrismaClient } from '@prisma/client';
import { PaiementRepository } from '../repository/PaiementRepository.js';
import { BulletinService } from './BulletinService.js';
const prisma = new PrismaClient();
export class PaiementService {
    repository = new PaiementRepository();
    bulletinService = new BulletinService();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data) {
        // Ensure date is a Date object
        const paymentData = {
            ...data,
            date: new Date(data.date)
        };
        // Create the payment
        const paiement = await this.repository.create(paymentData);
        // Update bulletin status based on total payments
        await this.updateBulletinStatus(data.bulletinId);
        return paiement;
    }
    async update(id, data) {
        const paiement = await this.repository.update(id, data);
        // If bulletinId was updated, update both old and new bulletin statuses
        if (data.bulletinId) {
            const oldPaiement = await this.repository.findById(id);
            if (oldPaiement && oldPaiement.bulletinId !== data.bulletinId) {
                await this.updateBulletinStatus(oldPaiement.bulletinId);
            }
            await this.updateBulletinStatus(data.bulletinId);
        }
        else {
            // Update the current bulletin's status
            const currentPaiement = await this.repository.findById(id);
            if (currentPaiement) {
                await this.updateBulletinStatus(currentPaiement.bulletinId);
            }
        }
        return paiement;
    }
    async delete(id) {
        // Get the payment before deleting to update bulletin status
        const paiement = await this.repository.findById(id);
        if (paiement) {
            await this.repository.delete(id);
            await this.updateBulletinStatus(paiement.bulletinId);
        }
    }
    async getByBulletin(bulletinId) {
        return prisma.paiement.findMany({
            where: { bulletinId },
            orderBy: { date: 'desc' }
        });
    }
    async getByEntreprise(entrepriseId) {
        return prisma.paiement.findMany({
            where: {
                bulletin: {
                    employe: {
                        entrepriseId
                    }
                }
            },
            include: {
                bulletin: {
                    include: {
                        employe: true
                    }
                }
            },
            orderBy: { date: 'desc' }
        });
    }
    async updateBulletinStatus(bulletinId) {
        // Get the bulletin
        const bulletin = await this.bulletinService.getById(bulletinId);
        if (!bulletin)
            return;
        // Get all payments for this bulletin
        const payments = await this.getByBulletin(bulletinId);
        const totalPaid = payments.reduce((sum, payment) => sum + payment.montant, 0);
        // Update bulletin status based on payment amount
        if (totalPaid === 0) {
            await this.bulletinService.update(bulletinId, { statut: 'EN_ATTENTE' });
        }
        else if (totalPaid >= bulletin.netAPayer) {
            await this.bulletinService.markAsPaid(bulletinId);
        }
        else {
            await this.bulletinService.markAsPartiallyPaid(bulletinId);
        }
    }
}
//# sourceMappingURL=PaiementService.js.map