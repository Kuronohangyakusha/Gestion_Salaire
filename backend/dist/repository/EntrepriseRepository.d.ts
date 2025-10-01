import type { Entreprise } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class EntrepriseRepository implements IRepository<Entreprise> {
    findAll(): Promise<Entreprise[]>;
    findById(id: number): Promise<Entreprise | null>;
    create(data: Omit<Entreprise, 'id'>): Promise<Entreprise>;
    update(id: number, data: Partial<Entreprise>): Promise<Entreprise>;
    delete(id: number): Promise<void>;
}
//# sourceMappingURL=EntrepriseRepository.d.ts.map