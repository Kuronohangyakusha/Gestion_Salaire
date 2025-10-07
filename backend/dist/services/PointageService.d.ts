import type { Pointage } from '@prisma/client';
export declare class PointageService {
    private repository;
    getAll(): Promise<Pointage[]>;
    getById(id: number): Promise<Pointage | null>;
    create(data: Omit<Pointage, 'id'>): Promise<Pointage>;
    update(id: number, data: Partial<Pointage>): Promise<Pointage>;
    delete(id: number): Promise<void>;
    getByEmploye(employeId: number): Promise<Pointage[]>;
    getByEntreprise(entrepriseId: number): Promise<Pointage[]>;
    getByEntreprisePaginated(entrepriseId: number, page?: number, limit?: number): Promise<{
        pointages: Pointage[];
        total: number;
    }>;
    getByDateRange(entrepriseId: number, startDate: Date, endDate: Date): Promise<Pointage[]>;
    checkTodayAttendance(employeId: number): Promise<Pointage | null>;
    markAbsent(employeId: number, entrepriseId: number, date?: Date): Promise<Pointage>;
    private determineArrivalStatus;
    private determineStatus;
    generateQRCode(employeId: number): Promise<string>;
    validateQRCode(qrData: string): Promise<{
        employeId: number;
        valid: boolean;
    }>;
    markAbsentsForDate(entrepriseId: number, date?: Date): Promise<void>;
    getMonthlyAttendanceStats(employeId: number, year: number, month: number): Promise<{
        totalDays: number;
        presentDays: number;
        absentDays: number;
        lateDays: number;
    }>;
}
//# sourceMappingURL=PointageService.d.ts.map