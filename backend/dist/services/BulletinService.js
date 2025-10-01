import { BulletinRepository } from '../repository/BulletinRepository.js';
export class BulletinService {
    repository = new BulletinRepository();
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