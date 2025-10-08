import { EmployeRepository } from '../repository/EmployeRepository.js';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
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
    async getByEntreprisePaginated(entrepriseId, page = 1, limit = 10, filters = {}) {
        return this.repository.findByEntreprisePaginated(entrepriseId, page, limit, filters);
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
        // Delete related bulletins and pointages first
        await prisma.bulletin.deleteMany({ where: { employeId: id } });
        await prisma.pointage.deleteMany({ where: { employeId: id } });
        return this.repository.delete(id);
    }
    async getPayments(employeId) {
        return prisma.paiement.findMany({
            where: {
                bulletin: {
                    employeId
                }
            },
            include: {
                bulletin: {
                    include: {
                        cycle: true
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });
    }
}
//# sourceMappingURL=EmployeService.js.map