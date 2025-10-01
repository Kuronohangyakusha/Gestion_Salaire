import type { Bulletin } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class BulletinRepository implements IRepository<Bulletin> {
    findAll(): Promise<Bulletin[]>;
    findById(id: number): Promise<Bulletin | null>;
    create(data: Omit<Bulletin, 'id'>): Promise<Bulletin>;
    update(id: number, data: Partial<Bulletin>): Promise<Bulletin>;
    delete(id: number): Promise<void>;
    findByCycle(cycleId: number): Promise<Bulletin[]>;
    findByEmploye(employeId: number): Promise<Bulletin[]>;
    findUnpaidByCycle(cycleId: number): Promise<Bulletin[]>;
    findByEntreprise(entrepriseId: number): Promise<Bulletin[]>;
}
//# sourceMappingURL=BulletinRepository.d.ts.map