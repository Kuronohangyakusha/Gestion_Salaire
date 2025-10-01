import type { Utilisateur } from '@prisma/client';
export declare class AuthService {
    private refreshTokenRepo;
    private utilisateurRepo;
    hashPassword(password: string): Promise<string>;
    verifyPassword(password: string, hash: string): Promise<boolean>;
    generateAccessToken(user: Partial<Utilisateur>): string;
    generateRefreshToken(user: Partial<Utilisateur>): string;
    login(email: string, password: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            entrepriseId: number | null;
            createdAt: Date;
            email: string;
            motDePasse: string;
            role: import("@prisma/client").$Enums.Role;
        };
    }>;
    register(userData: Omit<Utilisateur, 'id'>): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            entrepriseId: number | null;
            createdAt: Date;
            email: string;
            motDePasse: string;
            role: import("@prisma/client").$Enums.Role;
        };
    }>;
    refreshToken(token: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(token: string): Promise<void>;
}
//# sourceMappingURL=AuthService.d.ts.map