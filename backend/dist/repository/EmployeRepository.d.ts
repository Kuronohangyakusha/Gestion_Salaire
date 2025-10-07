import type { Employe } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class EmployeRepository implements IRepository<Employe> {
    findAll(): Promise<Employe[]>;
    findAllByEntreprise(entrepriseId: number): Promise<Employe[]>;
    findFiltered(entrepriseId: number, filters: {
        nomComplet?: string;
        poste?: string;
        typeContrat?: string;
        actif?: boolean;
    }): Promise<Employe[]>;
    findById(id: number): Promise<Employe | null>;
    create(data: Omit<Employe, 'id'>): Promise<Employe>;
    update(id: number, data: Partial<Employe>): Promise<Employe>;
    delete(id: number): Promise<void>;
    findByEntreprisePaginated(entrepriseId: number, page?: number, limit?: number, filters?: {
        nomComplet?: string;
        poste?: string;
        typeContrat?: string;
        actif?: boolean;
    }): Promise<{
        employes: Employe[];
        total: number;
    }>;
}
//# sourceMappingURL=EmployeRepository.d.ts.map