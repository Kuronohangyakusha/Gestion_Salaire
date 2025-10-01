import type { Utilisateur } from '@prisma/client';
import type { IRepository } from './Irepository.js';
export declare class UtilisateurRepository implements IRepository<Utilisateur> {
    findAll(): Promise<Utilisateur[]>;
    findById(id: number): Promise<Utilisateur | null>;
    create(data: Omit<Utilisateur, 'id'>): Promise<Utilisateur>;
    update(id: number, data: Partial<Utilisateur>): Promise<Utilisateur>;
    delete(id: number): Promise<void>;
    findByEmail(email: string): Promise<Utilisateur | null>;
}
//# sourceMappingURL=UtilisateurRepository.d.ts.map