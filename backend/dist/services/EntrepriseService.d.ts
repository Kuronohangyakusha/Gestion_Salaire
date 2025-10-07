import type { Entreprise, Employe, Utilisateur, Paiement } from '@prisma/client';
export declare class EntrepriseService {
    private repository;
    private utilisateurService;
    getAll(): Promise<Entreprise[]>;
    getById(id: number): Promise<Entreprise | null>;
    create(data: Omit<Entreprise, 'id'>, adminUser?: {
        email: string;
        motDePasse: string;
    }): Promise<Entreprise>;
    update(id: number, data: Partial<Entreprise>): Promise<Entreprise>;
    delete(id: number): Promise<void>;
    getEmployees(entrepriseId: number): Promise<Employe[]>;
    getUsers(entrepriseId: number, page?: number, limit?: number, filters?: {
        email?: string;
        prenom?: string;
        nom?: string;
        role?: string;
    }): Promise<{
        utilisateurs: Utilisateur[];
        total: number;
    }>;
    getPayments(entrepriseId: number): Promise<Paiement[]>;
}
//# sourceMappingURL=EntrepriseService.d.ts.map