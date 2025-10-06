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
            nom: string | null;
            email: string;
            motDePasse: string;
            prenom: string | null;
            role: import("@prisma/client").$Enums.Role;
            createdAt: Date;
            entrepriseId: number | null;
        };
    }>;
    register(userData: Omit<Utilisateur, 'id'>): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            nom: string | null;
            email: string;
            motDePasse: string;
            prenom: string | null;
            role: import("@prisma/client").$Enums.Role;
            createdAt: Date;
            entrepriseId: number | null;
        };
    }>;
    refreshToken(token: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(token: string): Promise<void>;
}
//# sourceMappingURL=AuthService.d.ts.map