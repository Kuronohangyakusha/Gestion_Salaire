import type { RefreshToken } from '@prisma/client';
export declare class RefreshTokenRepository {
    create(data: Omit<RefreshToken, 'id'>): Promise<RefreshToken>;
    findByToken(token: string): Promise<RefreshToken | null>;
    delete(token: string): Promise<void>;
    deleteByUserId(userId: number): Promise<void>;
}
//# sourceMappingURL=RefreshTokenRepository.d.ts.map