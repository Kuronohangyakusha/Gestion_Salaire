import { BulletinService } from '../services/BulletinService.js';
export class BulletinController {
    service = new BulletinService();
    async getAll(req, res) {
        try {
            const bulletins = await this.service.getAll();
            res.json(bulletins);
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
            const bulletin = await this.service.getById(id);
            if (!bulletin) {
                return res.status(404).json({ error: 'Bulletin not found' });
            }
            res.json(bulletin);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const data = req.body;
            const bulletin = await this.service.create(data);
            res.status(201).json(bulletin);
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
            const bulletin = await this.service.update(id, data);
            res.json(bulletin);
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
    async getByCycle(req, res) {
        try {
            const cycleIdStr = req.params.cycleId;
            if (!cycleIdStr) {
                return res.status(400).json({ error: 'Cycle ID is required' });
            }
            const cycleId = parseInt(cycleIdStr);
            const bulletins = await this.service.getByCycle(cycleId);
            res.json(bulletins);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getByEmploye(req, res) {
        try {
            const employeIdStr = req.params.employeId;
            if (!employeIdStr) {
                return res.status(400).json({ error: 'Employe ID is required' });
            }
            const employeId = parseInt(employeIdStr);
            const bulletins = await this.service.getByEmploye(employeId);
            res.json(bulletins);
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
            const bulletins = await this.service.getByEntreprise(entrepriseId);
            res.json(bulletins);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async markAsPaid(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const bulletin = await this.service.markAsPaid(id);
            res.json(bulletin);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
//# sourceMappingURL=BulletinController.js.map