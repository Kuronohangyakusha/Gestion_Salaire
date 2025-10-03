import type { Entreprise, Employe, Utilisateur, Paiement } from '@prisma/client';
export declare class EntrepriseService {
    private repository;
    getAll(): Promise<Entreprise[]>;
    getById(id: number): Promise<Entreprise | null>;
    create(data: Omit<Entreprise, 'id'>, adminUser?: {
        email: string;
        motDePasse: string;
    }): Promise<Entreprise>;
    update(id: number, data: Partial<Entreprise>): Promise<Entreprise>;
    delete(id: number): Promise<void>;
    getEmployees(entrepriseId: number): Promise<Employe[]>;
    getUsers(entrepriseId: number): Promise<Utilisateur[]>;
    getPayments(entrepriseId: number): Promise<Paiement[]>;
}
//# sourceMappingURL=EntrepriseService.d.ts.map