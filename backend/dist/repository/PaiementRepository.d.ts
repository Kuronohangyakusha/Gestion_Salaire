import type { Paiement } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class PaiementRepository implements IRepository<Paiement> {
    findAll(): Promise<Paiement[]>;
    findById(id: number): Promise<Paiement | null>;
    create(data: Omit<Paiement, 'id'>): Promise<Paiement>;
    update(id: number, data: Partial<Paiement>): Promise<Paiement>;
    delete(id: number): Promise<void>;
}
//# sourceMappingURL=PaiementRepository.d.ts.map