import { PrismaClient } from '@prisma/client';
import { EntrepriseRepository } from '../repository/EntrepriseRepository.js';
const prisma = new PrismaClient();
export class EntrepriseService {
    repository = new EntrepriseRepository();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data) {
        return this.repository.create(data);
    }
    async update(id, data) {
        return this.repository.update(id, data);
    }
    async delete(id) {
        return this.repository.delete(id);
    }
    // Additional methods for retrieving enterprise data
    async getEmployees(entrepriseId) {
        return prisma.employe.findMany({ where: { entrepriseId } });
    }
    async getUsers(entrepriseId) {
        return prisma.utilisateur.findMany({ where: { entrepriseId } });
    }
    async getPayments(entrepriseId) {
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
//# sourceMappingURL=EntrepriseService.js.map