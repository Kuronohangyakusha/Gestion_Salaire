import type { Request, Response } from 'express';
import { CyclePaieService } from '../services/CyclePaieService.js';

export class CyclePaieController {
  private service = new CyclePaieService();

  async getAll(req: Request, res: Response) {
    try {
      const cycles = await this.service.getAll();
      res.json(cycles);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getById(req: Request, res: Response) {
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
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const data = req.body;
      const cycle = await this.service.create(data);
      res.status(201).json(cycle);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Bad request' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const idStr = req.params.id;
      if (!idStr) {
        return res.status(400).json({ error: 'ID is required' });
      }
      const id = parseInt(idStr);
      const data = req.body;
      const cycle = await this.service.update(id, data);
      res.json(cycle);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const idStr = req.params.id;
      if (!idStr) {
        return res.status(400).json({ error: 'ID is required' });
      }
      const id = parseInt(idStr);
      await this.service.delete(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getByEntreprise(req: Request, res: Response) {
    try {
      const entrepriseIdStr = req.params.entrepriseId;
      if (!entrepriseIdStr) {
        return res.status(400).json({ error: 'Entreprise ID is required' });
      }
      const entrepriseId = parseInt(entrepriseIdStr);
      const cycles = await this.service.getByEntreprise(entrepriseId);
      res.json(cycles);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async generateBulletins(req: Request, res: Response) {
    try {
      const idStr = req.params.id;
      if (!idStr) {
        return res.status(400).json({ error: 'ID is required' });
      }
      const id = parseInt(idStr);
      const cycle = await this.service.generateBulletins(id);
      res.json(cycle);
    } catch (error: any) {
      console.error('Error generating bulletins:', error);
      res.status(500).json({ error: error.message || 'Erreur lors de la génération des bulletins' });
    }
  }

  async regenerateBulletins(req: Request, res: Response) {
    try {
      const idStr = req.params.id;
      if (!idStr) {
        return res.status(400).json({ error: 'ID is required' });
      }
      const id = parseInt(idStr);
      const cycle = await this.service.regenerateBulletins(id);
      res.json(cycle);
    } catch (error: any) {
      console.error('Error regenerating bulletins:', error);
      res.status(500).json({ error: error.message || 'Erreur lors de la régénération des bulletins' });
    }
  }

  async closeCycle(req: Request, res: Response) {
    try {
      const idStr = req.params.id;
      if (!idStr) {
        return res.status(400).json({ error: 'ID is required' });
      }
      const id = parseInt(idStr);
      const cycle = await this.service.closeCycle(id);
      res.json(cycle);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Bad request' });
    }
  }
}