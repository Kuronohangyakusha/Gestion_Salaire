import { PrismaClient, Role } from '@prisma/client';
import { EntrepriseRepository } from '../repository/EntrepriseRepository.js';
import { UtilisateurService } from './UtilisateurService.js';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
export class EntrepriseService {
    repository = new EntrepriseRepository();
    utilisateurService = new UtilisateurService();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data, adminUser) {
        const normalizedData = {
            ...data,
            typePeriode: data.typePeriode.toUpperCase()
        };
        const entreprise = await this.repository.create(normalizedData);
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
        // Normalize typePeriode to uppercase if provided
        const normalizedData = {
            ...data,
            typePeriode: data.typePeriode ? data.typePeriode.toUpperCase() : undefined
        };
        return this.repository.update(id, normalizedData);
    }
    async delete(id) {
        return this.repository.delete(id);
    }
    // Additional methods for retrieving enterprise data
    async getEmployees(entrepriseId) {
        return prisma.employe.findMany({ where: { entrepriseId } });
    }
    async getUsers(entrepriseId, page = 1, limit = 10, filters = {}) {
        return this.utilisateurService.getByEntreprisePaginated(entrepriseId, page, limit, filters);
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