import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { RefreshTokenRepository } from '../repository/RefreshTokenRepository.js';
import { UtilisateurRepository } from '../repository/UtilisateurRepository.js';
export class AuthService {
    refreshTokenRepo = new RefreshTokenRepository();
    utilisateurRepo = new UtilisateurRepository();
    async hashPassword(password) {
        return bcrypt.hash(password, 10);
    }
    async verifyPassword(password, hash) {
        return bcrypt.compare(password, hash);
    }
    generateAccessToken(user) {
        return jwt.sign({ id: user.id, email: user.email, role: user.role, entrepriseId: user.entrepriseId }, process.env.JWT_SECRET, { expiresIn: '24h' });
    }
    generateRefreshToken(user) {
        return jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    }
    async login(email, password) {
        const user = await this.utilisateurRepo.findByEmail(email);
        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }
        const isValidPassword = await this.verifyPassword(password, user.motDePasse);
        if (!isValidPassword) {
            throw new Error('Invalid password');
        }
        const accessToken = this.generateAccessToken(user);
        const refreshToken = this.generateRefreshToken(user);
        // Store refresh token
        await this.refreshTokenRepo.create({
            token: refreshToken,
            userId: user.id,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });
        return { accessToken, refreshToken, user };
    }
    async register(userData) {
        const hashedPassword = await this.hashPassword(userData.motDePasse);
        const user = await this.utilisateurRepo.create({
            ...userData,
            motDePasse: hashedPassword
        });
        const accessToken = this.generateAccessToken(user);
        const refreshToken = this.generateRefreshToken(user);
        await this.refreshTokenRepo.create({
            token: refreshToken,
            userId: user.id,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });
        return { accessToken, refreshToken, user };
    }
    async refreshToken(token) {
        const storedToken = await this.refreshTokenRepo.findByToken(token);
        if (!storedToken) {
            throw new Error('Invalid refresh token');
        }
        if (storedToken.expiresAt < new Date()) {
            await this.refreshTokenRepo.delete(token);
            throw new Error('Refresh token expired');
        }
        const user = await this.utilisateurRepo.findById(storedToken.userId);
        if (!user) {
            throw new Error('User not found');
        }
        const accessToken = this.generateAccessToken(user);
        const newRefreshToken = this.generateRefreshToken(user);
        // Delete old refresh token and create new one
        await this.refreshTokenRepo.delete(token);
        await this.refreshTokenRepo.create({
            token: newRefreshToken,
            userId: user.id,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });
        return { accessToken, refreshToken: newRefreshToken };
    }
    async logout(token) {
        await this.refreshTokenRepo.delete(token);
    }
}
//# sourceMappingURL=AuthService.js.map