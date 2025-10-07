import { EmployeService } from '../services/EmployeService.js';
import puppeteer from 'puppeteer';
export class EmployeController {
    service = new EmployeService();
    async getAll(req, res) {
        try {
            const { entrepriseId, nomComplet, poste, typeContrat, actif, page, limit } = req.query;
            const pageNum = parseInt(page) || 1;
            const limitNum = parseInt(limit) || 10;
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
                const result = await this.service.getByEntreprisePaginated(parseInt(entrepriseId), pageNum, limitNum, filters);
                res.json(result);
            }
            else {
                // For admin users, return all employes with pagination
                const employes = await this.service.getAll();
                const startIndex = (pageNum - 1) * limitNum;
                const endIndex = startIndex + limitNum;
                const paginatedEmployes = employes.slice(startIndex, endIndex);
                res.json({
                    employes: paginatedEmployes,
                    total: employes.length
                });
            }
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
            // Générer automatiquement la carte de pointage en PDF avec QR code
            try {
                // Générer le QR code d'abord
                const qrResponse = await fetch(`${req.protocol}://${req.get('host')}/api/pointages/qr-code/${employe.id}`, {
                    headers: {
                        'Authorization': req.headers.authorization || '',
                    }
                });
                let qrCodeData = null;
                if (qrResponse.ok) {
                    const qrResult = await qrResponse.json();
                    qrCodeData = qrResult.qrCode;
                }
                // Générer le PDF de la carte de pointage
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
                body {
                  font-family: Arial, sans-serif;
                  margin: 0;
                  padding: 20px;
                  text-align: center;
                  background: #f8f9fa;
                }
                .card {
                  background: white;
                  border-radius: 10px;
                  padding: 30px;
                  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                  max-width: 400px;
                  margin: 0 auto;
                }
                .header {
                  margin-bottom: 30px;
                  border-bottom: 2px solid #e9ecef;
                  padding-bottom: 20px;
                }
                .qr-container {
                  margin: 30px 0;
                  padding: 20px;
                  background: #f8f9fa;
                  border-radius: 8px;
                  border: 2px dashed #dee2e6;
                }
                .info {
                  margin-top: 20px;
                  font-size: 14px;
                  color: #6c757d;
                }
                .instructions {
                  margin-top: 30px;
                  padding: 20px;
                  background: #e7f3ff;
                  border-radius: 8px;
                  border-left: 4px solid #0066cc;
                  text-align: left;
                }
                .instructions h3 {
                  margin-top: 0;
                  color: #0066cc;
                }
                .company-name {
                  color: #495057;
                  font-size: 18px;
                  font-weight: bold;
                  margin-top: 10px;
                }
              </style>
            </head>
            <body>
              <div class="card">
                <div class="header">
                  <h1 style="color: #495057; margin: 0;">Carte de Pointage</h1>
                  <div class="company-name">${employe.entreprise?.nom || 'Entreprise'}</div>
                </div>

                <div class="qr-container">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeData)}"
                       alt="QR Code de pointage"
                       style="width: 200px; height: 200px; margin: 0 auto; display: block; border-radius: 8px;" />
                </div>

                <div class="info">
                  <p><strong>Employé:</strong> ${employe.nomComplet}</p>
                  <p><strong>Poste:</strong> ${employe.poste}</p>
                  <p><strong>Type de contrat:</strong> ${employe.typeContrat}</p>
                  <p><strong>ID:</strong> ${employe.id}</p>
                </div>

                <div class="instructions">
                  <h3>📱 Comment utiliser cette carte</h3>
                  <ol style="margin: 10px 0; padding-left: 20px;">
                    <li>Présentez ce QR code devant la caméra du système de pointage</li>
                    <li>Assurez-vous que le code est bien visible</li>
                    <li>Le pointage s'enregistre automatiquement à l'arrivée et au départ</li>
                    <li>Conservez cette carte en lieu sûr</li>
                  </ol>
                  <p style="margin: 10px 0; font-size: 12px; color: #666;">
                    <strong>Note:</strong> Cette carte est personnelle et ne doit pas être partagée.
                  </p>
                </div>
              </div>
            </body>
          </html>
        `;
                await page.setContent(html);
                const pdfBuffer = await page.pdf({
                    format: 'A4',
                    printBackground: true,
                    margin: {
                        top: '20px',
                        right: '20px',
                        bottom: '20px',
                        left: '20px'
                    }
                });
                await browser.close();
                // Retourner le PDF directement au lieu de l'employé JSON
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', `attachment; filename=carte-pointage-${employe.nomComplet.replace(/\s+/g, '-')}.pdf`);
                res.send(pdfBuffer);
            }
            catch (pdfError) {
                console.error('Error generating employee card PDF:', pdfError);
                // Si génération PDF échoue, retourner l'employé en JSON
                res.status(201).json(employe);
            }
        }
        catch (error) {
            console.error('Error creating employee:', error);
            res.status(500).json({ error: error.message || 'Erreur lors de la création de l\'employé' });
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
    async getPayments(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const payments = await this.service.getPayments(id);
            res.json(payments);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
//# sourceMappingURL=EmployeController.js.map