import { UtilisateurRepository } from '../repository/UtilisateurRepository.js';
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
        return this.repository.delete(id);
    }
}
//# sourceMappingURL=UtilisateurService.js.map