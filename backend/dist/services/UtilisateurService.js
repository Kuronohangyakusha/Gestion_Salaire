import { PrismaClient } from '@prisma/client';
import { UtilisateurRepository } from '../repository/UtilisateurRepository.js';
const prisma = new PrismaClient();
export class UtilisateurService {
    repository = new UtilisateurRepository();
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
        // Delete related refresh tokens first
        await prisma.refreshToken.deleteMany({ where: { userId: id } });
        return this.repository.delete(id);
    }
    async getByEntreprisePaginated(entrepriseId, page = 1, limit = 10, filters = {}) {
        return this.repository.findByEntreprisePaginated(entrepriseId, page, limit, filters);
    }
}
//# sourceMappingURL=UtilisateurService.js.map