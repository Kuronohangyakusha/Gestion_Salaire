import type { Utilisateur } from '@prisma/client';
export declare class UtilisateurService {
    private repository;
    getAll(): Promise<Utilisateur[]>;
    getById(id: number): Promise<Utilisateur | null>;
    create(data: Omit<Utilisateur, 'id'>): Promise<Utilisateur>;
    update(id: number, data: Partial<Utilisateur>): Promise<Utilisateur>;
    delete(id: number): Promise<void>;
    getByEntreprisePaginated(entrepriseId: number, page?: number, limit?: number, filters?: {
        email?: string;
        prenom?: string;
        nom?: string;
        role?: string;
    }): Promise<{
        utilisateurs: Utilisateur[];
        total: number;
    }>;
}
//# sourceMappingURL=UtilisateurService.d.ts.map