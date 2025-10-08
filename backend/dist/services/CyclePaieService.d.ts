import type { CyclePaie } from '@prisma/client';
export declare class CyclePaieService {
    private repository;
    private bulletinRepository;
    private employeService;
    getAll(): Promise<CyclePaie[]>;
    getById(id: number): Promise<CyclePaie | null>;
    create(data: Omit<CyclePaie, 'id'>): Promise<CyclePaie>;
    update(id: number, data: Partial<CyclePaie>): Promise<CyclePaie>;
    delete(id: number): Promise<void>;
    getByEntreprise(entrepriseId: number): Promise<CyclePaie[]>;
    private generateBulletinsForCycle;
    generateBulletins(cycleId: number): Promise<CyclePaie>;
    closeCycle(cycleId: number): Promise<CyclePaie>;
    regenerateBulletins(cycleId: number): Promise<CyclePaie>;
}
//# sourceMappingURL=CyclePaieService.d.ts.map