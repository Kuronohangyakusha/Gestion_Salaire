import { PrismaClient, Role } from '@prisma/client';
import { EntrepriseRepository } from '../repository/EntrepriseRepository.js';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
export class EntrepriseService {
    repository = new EntrepriseRepository();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data, adminUser) {
        const entreprise = await this.repository.create(data);
        if (adminUser) {
            const hashedPassword = await bcrypt.hash(adminUser.motDePasse, 10);
            await prisma.utilisateur.create({
                data: {
                    email: adminUser.email,
                    motDePasse: hashedPassword,
                    role: Role.ADMIN,
                    entrepriseId: entreprise.id,
                },
            });
        }
        return entreprise;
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