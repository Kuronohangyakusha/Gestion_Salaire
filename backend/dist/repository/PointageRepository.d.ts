import type { Pointage } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class PointageRepository implements IRepository<Pointage> {
    findAll(): Promise<Pointage[]>;
    findById(id: number): Promise<Pointage | null>;
    create(data: Omit<Pointage, 'id'>): Promise<Pointage>;
    update(id: number, data: Partial<Pointage>): Promise<Pointage>;
    delete(id: number): Promise<void>;
    findByEmploye(employeId: number): Promise<Pointage[]>;
    findByEntreprise(entrepriseId: number): Promise<Pointage[]>;
    findByEntreprisePaginated(entrepriseId: number, page?: number, limit?: number): Promise<{
        pointages: Pointage[];
        total: number;
    }>;
    findByDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Pointage[]>;
    checkTodayAttendance(employeId: number, date: Date): Promise<Pointage | null>;
}
//# sourceMappingURL=PointageRepository.d.ts.map