import { PaiementService } from '../services/PaiementService.js';
export class PaiementController {
    service = new PaiementService();
    async getAll(req, res) {
        try {
            const paiements = await this.service.getAll();
            res.json(paiements);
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
            const paiement = await this.service.getById(id);
            if (!paiement) {
                return res.status(404).json({ error: 'Paiement not found' });
            }
            res.json(paiement);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const data = req.body;
            const paiement = await this.service.create(data);
            res.status(201).json(paiement);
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
            const data = req.body;
            const paiement = await this.service.update(id, data);
            res.json(paiement);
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
            await this.service.delete(id);
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getByBulletin(req, res) {
        try {
            const bulletinIdStr = req.params.bulletinId;
            if (!bulletinIdStr) {
                return res.status(400).json({ error: 'Bulletin ID is required' });
            }
            const bulletinId = parseInt(bulletinIdStr);
            const payments = await this.service.getByBulletin(bulletinId);
            res.json(payments);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getByEntreprise(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            const payments = await this.service.getByEntreprise(entrepriseId);
            res.json(payments);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
//# sourceMappingURL=PaiementController.js.map