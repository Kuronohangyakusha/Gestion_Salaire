import type { Paiement } from '@prisma/client';
export declare class PaiementService {
    private repository;
    private bulletinService;
    getAll(): Promise<Paiement[]>;
    getById(id: number): Promise<Paiement | null>;
    create(data: Omit<Paiement, 'id'>): Promise<Paiement>;
    update(id: number, data: Partial<Paiement>): Promise<Paiement>;
    delete(id: number): Promise<void>;
    getByBulletin(bulletinId: number): Promise<Paiement[]>;
    getByEntreprise(entrepriseId: number): Promise<Paiement[]>;
    private updateBulletinStatus;
}
//# sourceMappingURL=PaiementService.d.ts.map