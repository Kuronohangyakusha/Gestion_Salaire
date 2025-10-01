import { EmployeRepository } from '../repository/EmployeRepository.js';
export class EmployeService {
    repository = new EmployeRepository();
    async getAll() {
        return this.repository.findAll();
    }
    async getAllByEntreprise(entrepriseId) {
        return this.repository.findAllByEntreprise(entrepriseId);
    }
    async getFiltered(entrepriseId, filters) {
        return this.repository.findFiltered(entrepriseId, filters);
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
}
//# sourceMappingURL=EmployeService.js.map