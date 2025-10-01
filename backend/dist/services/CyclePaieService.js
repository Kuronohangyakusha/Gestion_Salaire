import { PrismaClient } from '@prisma/client';
import { CyclePaieRepository } from '../repository/CyclePaieRepository.js';
import { BulletinRepository } from '../repository/BulletinRepository.js';
import { EmployeService } from './EmployeService.js';
const prisma = new PrismaClient();
export class CyclePaieService {
    repository = new CyclePaieRepository();
    bulletinRepository = new BulletinRepository();
    employeService = new EmployeService();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data) {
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
    async update(id, data) {
        return this.repository.update(id, data);
    }
    async delete(id) {
        // Delete all associated bulletins first
        const bulletins = await this.bulletinRepository.findByCycle(id);
        for (const bulletin of bulletins) {
            await this.bulletinRepository.delete(bulletin.id);
        }
        await this.repository.delete(id);
    }
    async getByEntreprise(entrepriseId) {
        return this.repository.findByEntreprise(entrepriseId);
    }
    async generateBulletinsForCycle(cycleId, entrepriseId) {
        const employees = await this.employeService.getAllByEntreprise(entrepriseId);
        const activeEmployees = employees.filter(emp => emp.actif);
        for (const employee of activeEmployees) {
            const bulletinData = {
                brut: employee.montantBase,
                deductions: 0, // Could be calculated based on employee data
                netAPayer: employee.montantBase, // Simplified calculation
                statut: 'EN_ATTENTE',
                employeId: employee.id,
                cycleId: cycleId,
                joursTravailles: null
            };
            await prisma.bulletin.create({ data: bulletinData });
        }
    }
    async closeCycle(cycleId) {
        // Check if all bulletins are paid
        const unpaidBulletins = await this.bulletinRepository.findUnpaidByCycle(cycleId);
        if (unpaidBulletins.length > 0) {
            throw new Error('Impossible de clôturer le cycle : tous les bulletins doivent être payés');
        }
        return this.repository.update(cycleId, { statut: 'CLOTURE' });
    }
}
//# sourceMappingURL=CyclePaieService.js.map