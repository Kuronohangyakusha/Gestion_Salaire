import { CyclePaieService } from '../services/CyclePaieService.js';
export class CyclePaieController {
    service = new CyclePaieService();
    async getAll(req, res) {
        try {
            const cycles = await this.service.getAll();
            res.json(cycles);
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
            const cycle = await this.service.getById(id);
            if (!cycle) {
                return res.status(404).json({ error: 'Cycle de paie not found' });
            }
            res.json(cycle);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const data = req.body;
            const cycle = await this.service.create(data);
            res.status(201).json(cycle);
        }
        catch (error) {
            res.status(400).json({ error: error.message || 'Bad request' });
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
            const cycle = await this.service.update(id, data);
            res.json(cycle);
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
    async getByEntreprise(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            const cycles = await this.service.getByEntreprise(entrepriseId);
            res.json(cycles);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async generateBulletins(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const cycle = await this.service.generateBulletins(id);
            res.json(cycle);
        }
        catch (error) {
            console.error('Error generating bulletins:', error);
            res.status(500).json({ error: error.message || 'Erreur lors de la génération des bulletins' });
        }
    }
    async regenerateBulletins(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const cycle = await this.service.regenerateBulletins(id);
            res.json(cycle);
        }
        catch (error) {
            console.error('Error regenerating bulletins:', error);
            res.status(500).json({ error: error.message || 'Erreur lors de la régénération des bulletins' });
        }
    }
    async closeCycle(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const cycle = await this.service.closeCycle(id);
            res.json(cycle);
        }
        catch (error) {
            res.status(400).json({ error: error.message || 'Bad request' });
        }
    }
}
//# sourceMappingURL=CyclePaieController.js.map