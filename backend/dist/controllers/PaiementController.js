import { PaiementService } from '../services/PaiementService.js';
import puppeteer from 'puppeteer';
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
            console.error('Error creating payment:', error);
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
    async generatePDF(req, res) {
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
            const browser = await puppeteer.launch({
                headless: "new",
                executablePath: '/usr/bin/google-chrome',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = await browser.newPage();
            const html = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .info { margin-bottom: 20px; }
              .amount { margin-top: 30px; font-size: 18px; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Reçu de Paiement</h1>
              <h2>${paiement.bulletin.employe.nomComplet}</h2>
            </div>
            <div class="info">
              <p><strong>Poste:</strong> ${paiement.bulletin.employe.poste}</p>
              <p><strong>Entreprise:</strong> ${paiement.bulletin.employe.entreprise.nom}</p>
              <p><strong>Date de paiement:</strong> ${paiement.date.toLocaleDateString('fr-FR')}</p>
              <p><strong>Mode de paiement:</strong> ${paiement.mode}</p>
            </div>
            <div class="amount">
              <p><strong>Montant payé:</strong> ${paiement.montant.toLocaleString('fr-FR')} XOF</p>
            </div>
          </body>
        </html>
      `;
            await page.setContent(html);
            const pdfBuffer = await page.pdf({ format: 'A4' });
            await browser.close();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=recu-paiement-${paiement.bulletin.employe.nomComplet.replace(/\s+/g, '-')}-${paiement.date.toISOString().split('T')[0]}.pdf`);
            res.send(pdfBuffer);
        }
        catch (error) {
            console.error('PDF generation error:', error);
            res.status(500).json({ error: 'Erreur lors de la génération du PDF' });
        }
    }
}
//# sourceMappingURL=PaiementController.js.map