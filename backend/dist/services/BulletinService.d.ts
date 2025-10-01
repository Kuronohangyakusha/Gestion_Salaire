import type { Bulletin } from '@prisma/client';
export declare class BulletinService {
    private repository;
    getAll(): Promise<Bulletin[]>;
    getById(id: number): Promise<Bulletin | null>;
    create(data: Omit<Bulletin, 'id'>): Promise<Bulletin>;
    update(id: number, data: Partial<Bulletin>): Promise<Bulletin>;
    delete(id: number): Promise<void>;
    getByCycle(cycleId: number): Promise<Bulletin[]>;
    getByEmploye(employeId: number): Promise<Bulletin[]>;
    getUnpaidByCycle(cycleId: number): Promise<Bulletin[]>;
    getByEntreprise(entrepriseId: number): Promise<Bulletin[]>;
    markAsPaid(bulletinId: number): Promise<Bulletin>;
    markAsPartiallyPaid(bulletinId: number): Promise<Bulletin>;
}
//# sourceMappingURL=BulletinService.d.ts.map