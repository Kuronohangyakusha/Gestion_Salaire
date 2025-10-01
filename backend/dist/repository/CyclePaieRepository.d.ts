import type { CyclePaie } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class CyclePaieRepository implements IRepository<CyclePaie> {
    findAll(): Promise<CyclePaie[]>;
    findById(id: number): Promise<CyclePaie | null>;
    create(data: Omit<CyclePaie, 'id'>): Promise<CyclePaie>;
    update(id: number, data: Partial<CyclePaie>): Promise<CyclePaie>;
    delete(id: number): Promise<void>;
    findByEntreprise(entrepriseId: number): Promise<CyclePaie[]>;
    findByAnneeMois(entrepriseId: number, annee: number, mois: number): Promise<CyclePaie | null>;
}
//# sourceMappingURL=CyclePaieRepository.d.ts.map