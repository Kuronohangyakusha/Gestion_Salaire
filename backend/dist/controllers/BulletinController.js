import { BulletinService } from '../services/BulletinService.js';
import puppeteer from 'puppeteer';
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
    async generatePDF(req, res) {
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
              .amounts { margin-top: 30px; }
              .total { font-weight: bold; font-size: 18px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Bulletin de Paie</h1>
              <h2>${bulletin.employe.nomComplet}</h2>
            </div>
            <div class="info">
              <p><strong>Poste:</strong> ${bulletin.employe.poste}</p>
              <p><strong>Type de contrat:</strong> ${bulletin.employe.typeContrat}</p>
              <p><strong>Période:</strong> ${bulletin.cycle.annee}-${bulletin.cycle.mois}</p>
              <p><strong>Entreprise:</strong> ${bulletin.employe.entreprise.nom}</p>
              ${bulletin.employe.typeContrat === 'JOURNALIER' && bulletin.joursTravailles ? `<p><strong>Jours travaillés:</strong> ${bulletin.joursTravailles}</p>` : ''}
            </div>
            <div class="amounts">
              ${bulletin.employe.typeContrat === 'JOURNALIER' ? `<p><strong>Taux journalier:</strong> ${bulletin.employe.montantBase.toLocaleString('fr-FR')} XOF</p>` : ''}
              <p><strong>Montant Brut:</strong> ${bulletin.brut.toLocaleString('fr-FR')} XOF</p>
              <p><strong>Déductions:</strong> ${bulletin.deductions.toLocaleString('fr-FR')} XOF</p>
              <p class="total"><strong>Net à Payer:</strong> ${bulletin.netAPayer.toLocaleString('fr-FR')} XOF</p>
            </div>
          </body>
        </html>
      `;
            await page.setContent(html);
            const pdfBuffer = await page.pdf({ format: 'A4' });
            await browser.close();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=bulletin-${bulletin.employe.nomComplet.replace(/\s+/g, '-')}-${bulletin.cycle.annee}-${bulletin.cycle.mois}.pdf`);
            res.send(pdfBuffer);
        }
        catch (error) {
            console.error('PDF generation error:', error);
            res.status(500).json({ error: 'Erreur lors de la génération du PDF' });
        }
    }
}
//# sourceMappingURL=BulletinController.js.map