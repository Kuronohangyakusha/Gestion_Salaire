import type { Request, Response } from 'express';
import type { Utilisateur } from '@prisma/client';
import { UtilisateurService } from '../services/UtilisateurService.js';
import { AuthService } from '../services/AuthService.js';

export class UtilisateurController {
  private service = new UtilisateurService();
  private authService = new AuthService();

  async getAll(req: Request, res: Response) {
    try {
      const utilisateurs = await this.service.getAll();
      res.json(utilisateurs);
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
      const utilisateur = await this.service.getById(id);
      if (!utilisateur) {
        return res.status(404).json({ error: 'Utilisateur not found' });
      }
      res.json(utilisateur);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async create(req: any, res: Response) {
    try {
      const { email, password, prenom, nom, role, entrepriseId } = req.body;

      // Hash the password before saving
      const hashedPassword = await this.authService.hashPassword(password);

      const data = {
        email,
        motDePasse: hashedPassword,
        prenom,
        nom,
        role: role as any,
        entrepriseId,
      } as Omit<Utilisateur, 'id'>;
      const utilisateur = await this.service.create(data);
      res.status(201).json(utilisateur);
    } catch (error: any) {
      console.error('Create user error:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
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

      // Hash password if provided
      if (data.password) {
        data.motDePasse = await this.authService.hashPassword(data.password);
        delete data.password;
      }

      const utilisateur = await this.service.update(id, data);
      res.json(utilisateur);
    } catch (error: any) {
      console.error('Update user error:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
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

  // Auth methods
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }
      const result = await this.authService.login(email, password);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  }

  async register(req: any, res: Response) {
    try {
      const userData = { ...req.body, role: 'SUPER_ADMIN' };
      const result = await this.authService.register(userData);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token is required' });
      }
      const result = await this.authService.refreshToken(refreshToken);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token is required' });
      }
      await this.authService.logout(refreshToken);
      res.json({ message: 'Logged out successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}