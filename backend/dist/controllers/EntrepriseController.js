import { EntrepriseService } from '../services/EntrepriseService.js';
export class EntrepriseController {
    service = new EntrepriseService();
    async getAll(req, res) {
        try {
            const entreprises = await this.service.getAll();
            res.json(entreprises);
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
            const entreprise = await this.service.getById(id);
            if (!entreprise) {
                return res.status(404).json({ error: 'Entreprise not found' });
            }
            // Vérifier que l'utilisateur peut accéder à cette entreprise
            if (req.user.role === 'SUPER_ADMIN') {
                if (!entreprise.allowSuperAdminAccess) {
                    return res.status(403).json({ error: 'Accès non autorisé à cette entreprise' });
                }
            }
            else if (req.user.entrepriseId !== id) {
                return res.status(403).json({ error: 'Accès non autorisé à cette entreprise' });
            }
            res.json(entreprise);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const { adminUser, ...entrepriseData } = req.body;
            if (req.file) {
                entrepriseData.logo = req.file.filename;
            }
            const entreprise = await this.service.create(entrepriseData, adminUser);
            res.status(201).json(entreprise);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async update(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            // Vérifier l'accès pour superadmin
            if (req.user.role === 'SUPER_ADMIN') {
                const currentEntreprise = await this.service.getById(id);
                if (!currentEntreprise || !currentEntreprise.allowSuperAdminAccess) {
                    return res.status(403).json({ error: 'Accès non autorisé à cette entreprise' });
                }
            }
            else if (req.user.entrepriseId !== id) {
                return res.status(403).json({ error: 'Accès non autorisé à cette entreprise' });
            }
            const data = req.body;
            if (req.file) {
                data.logo = req.file.filename;
            }
            const entreprise = await this.service.update(id, data);
            res.json(entreprise);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async delete(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            // Vérifier l'accès pour superadmin
            const entreprise = await this.service.getById(id);
            if (!entreprise) {
                return res.status(404).json({ error: 'Entreprise not found' });
            }
            if (req.user.role === 'SUPER_ADMIN' && !entreprise.allowSuperAdminAccess) {
                return res.status(403).json({ error: 'Accès non autorisé à cette entreprise' });
            }
            await this.service.delete(id);
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    // Additional endpoints for enterprise data
    async getEmployees(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const entrepriseId = parseInt(idStr);
            const employees = await this.service.getEmployees(entrepriseId);
            res.json(employees);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getUsers(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const entrepriseId = parseInt(idStr);
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const filters = {
                email: req.query.email,
                prenom: req.query.prenom,
                nom: req.query.nom,
                role: req.query.role
            };
            const result = await this.service.getUsers(entrepriseId, page, limit, filters);
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getPayments(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const entrepriseId = parseInt(idStr);
            const payments = await this.service.getPayments(entrepriseId);
            res.json(payments);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
//# sourceMappingURL=EntrepriseController.js.map