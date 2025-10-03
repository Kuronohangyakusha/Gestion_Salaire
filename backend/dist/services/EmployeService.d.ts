import type { Employe, Paiement } from '@prisma/client';
export declare class EmployeService {
    private repository;
    getAll(): Promise<Employe[]>;
    getAllByEntreprise(entrepriseId: number): Promise<Employe[]>;
    getFiltered(entrepriseId: number, filters: {
        nomComplet?: string;
        poste?: string;
        typeContrat?: string;
        actif?: boolean;
    }): Promise<Employe[]>;
    getById(id: number): Promise<Employe | null>;
    create(data: Omit<Employe, 'id'>): Promise<Employe>;
    update(id: number, data: Partial<Employe>): Promise<Employe>;
    delete(id: number): Promise<void>;
    getPayments(employeId: number): Promise<Paiement[]>;
}
//# sourceMappingURL=EmployeService.d.ts.map