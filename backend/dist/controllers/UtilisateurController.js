import { UtilisateurService } from '../services/UtilisateurService.js';
import { AuthService } from '../services/AuthService.js';
import { EmailService } from '../services/EmailService.js';
import { EntrepriseRepository } from '../repository/EntrepriseRepository.js';
export class UtilisateurController {
    service = new UtilisateurService();
    authService = new AuthService();
    emailService = new EmailService();
    entrepriseRepo = new EntrepriseRepository();
    async getAll(req, res) {
        try {
            const utilisateurs = await this.service.getAll();
            res.json(utilisateurs);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getById(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const utilisateur = await this.service.getById(id);
            if (!utilisateur) {
                return res.status(404).json({ error: 'Utilisateur not found' });
            }
            res.json(utilisateur);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const { email, password, prenom, nom, role, entrepriseId } = req.body;
            // Hash the password before saving
            const hashedPassword = await this.authService.hashPassword(password);
            const data = {
                email,
                motDePasse: hashedPassword,
                prenom,
                nom,
                role: role,
                entrepriseId,
            };
            const utilisateur = await this.service.create(data);
            // Send email with credentials
            try {
                let entrepriseName;
                if (entrepriseId) {
                    const entreprise = await this.entrepriseRepo.findById(entrepriseId);
                    entrepriseName = entreprise?.nom;
                }
                await this.emailService.sendUserCredentials(email, password, role, entrepriseName);
            }
            catch (emailError) {
                console.error('Error sending email:', emailError);
                // Don't fail the user creation if email fails
            }
            res.status(201).json(utilisateur);
        }
        catch (error) {
            console.error('Create user error:', error);
            // Handle Prisma unique constraint error
            if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
                return res.status(409).json({ error: 'Un utilisateur avec cet email existe déjà' });
            }
            res.status(500).json({ error: error.message || 'Erreur interne du serveur' });
        }
    }
    async update(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const data = req.body;
            // Hash password if provided
            if (data.password) {
                data.motDePasse = await this.authService.hashPassword(data.password);
                delete data.password;
            }
            const utilisateur = await this.service.update(id, data);
            res.json(utilisateur);
        }
        catch (error) {
            console.error('Update user error:', error);
            res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
    async delete(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            await this.service.delete(id);
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    // Auth methods
    async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required' });
            }
            const result = await this.authService.login(email, password);
            res.json(result);
        }
        catch (error) {
            res.status(401).json({ error: error.message });
        }
    }
    async register(req, res) {
        try {
            const { email, password, prenom, nom } = req.body;
            const userData = { ...req.body, role: 'SUPER_ADMIN' };
            const result = await this.authService.register(userData);
            // Send email with credentials
            try {
                await this.emailService.sendUserCredentials(email, password, 'SUPER_ADMIN');
            }
            catch (emailError) {
                console.error('Error sending email:', emailError);
                // Don't fail the registration if email fails
            }
            res.status(201).json(result);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ error: 'Refresh token is required' });
            }
            const result = await this.authService.refreshToken(refreshToken);
            res.json(result);
        }
        catch (error) {
            res.status(401).json({ error: error.message });
        }
    }
    async logout(req, res) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ error: 'Refresh token is required' });
            }
            await this.authService.logout(refreshToken);
            res.json({ message: 'Logged out successfully' });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
//# sourceMappingURL=UtilisateurController.js.map