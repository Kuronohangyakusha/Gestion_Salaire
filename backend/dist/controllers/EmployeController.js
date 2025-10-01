import { EmployeService } from '../services/EmployeService.js';
export class EmployeController {
    service = new EmployeService();
    async getAll(req, res) {
        try {
            const { entrepriseId, nomComplet, poste, typeContrat, actif } = req.query;
            let employes;
            if (entrepriseId) {
                const filters = {};
                if (nomComplet)
                    filters.nomComplet = nomComplet;
                if (poste)
                    filters.poste = poste;
                if (typeContrat)
                    filters.typeContrat = typeContrat;
                if (actif !== undefined)
                    filters.actif = actif === 'true';
                if (Object.keys(filters).length > 0) {
                    employes = await this.service.getFiltered(parseInt(entrepriseId), filters);
                }
                else {
                    employes = await this.service.getAllByEntreprise(parseInt(entrepriseId));
                }
            }
            else {
                employes = await this.service.getAll();
            }
            res.json(employes);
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
            const employe = await this.service.getById(id);
            if (!employe) {
                return res.status(404).json({ error: 'Employe not found' });
            }
            res.json(employe);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const data = req.body;
            const employe = await this.service.create(data);
            res.status(201).json(employe);
        }
        catch (error) {
            res.status(500).json({ error: error.message || 'Internal server error' });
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
            const employe = await this.service.update(id, data);
            res.json(employe);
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
}
//# sourceMappingURL=EmployeController.js.map