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
                const primaryColor = employe.entreprise?.couleurPrimaire || '#4F46E5';
                const secondaryColor = employe.entreprise?.couleurSecondaire || '#7C3AED';
                const html = `
          <!DOCTYPE html>
          <html lang="fr">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Carte de Pointage - ${employe.nomComplet}</title>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }

                body {
                  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  background: linear-gradient(135deg, ${primaryColor}15 0%, ${secondaryColor}15 100%);
                  min-height: 100vh;
                  padding: 40px 20px;
                  color: #1f2937;
                }

                .container {
                  max-width: 500px;
                  margin: 0 auto;
                  background: white;
                  border-radius: 24px;
                  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                  overflow: hidden;
                  position: relative;
                }

                .header {
                  background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%);
                  padding: 40px 30px 30px;
                  text-align: center;
                  color: white;
                  position: relative;
                }

                .header::before {
                  content: '';
                  position: absolute;
                  top: 0;
                  left: 0;
                  right: 0;
                  bottom: 0;
                  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="50" r="0.5" fill="white" opacity="0.05"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
                  opacity: 0.3;
                }

                .header-content {
                  position: relative;
                  z-index: 1;
                }

                .logo-section {
                  margin-bottom: 20px;
                }

                .logo {
                  width: 60px;
                  height: 60px;
                  background: rgba(255, 255, 255, 0.2);
                  border-radius: 16px;
                  display: inline-flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 24px;
                  font-weight: bold;
                  margin-bottom: 12px;
                }

                .title {
                  font-size: 28px;
                  font-weight: 700;
                  margin-bottom: 8px;
                  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                }

                .subtitle {
                  font-size: 16px;
                  font-weight: 400;
                  opacity: 0.9;
                }

                .content {
                  padding: 40px 30px;
                }

                .qr-section {
                  text-align: center;
                  margin-bottom: 32px;
                }

                .qr-frame {
                  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                  border: 3px solid ${primaryColor}20;
                  border-radius: 20px;
                  padding: 24px;
                  display: inline-block;
                  margin-bottom: 16px;
                  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
                }

                .qr-code {
                  width: 180px;
                  height: 180px;
                  border-radius: 12px;
                  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
                }

                .qr-label {
                  font-size: 14px;
                  font-weight: 500;
                  color: #64748b;
                  margin-top: 8px;
                }

                .info-section {
                  background: #f8fafc;
                  border-radius: 16px;
                  padding: 24px;
                  margin-bottom: 32px;
                  border: 1px solid #e2e8f0;
                }

                .info-title {
                  font-size: 18px;
                  font-weight: 600;
                  color: #1f2937;
                  margin-bottom: 16px;
                  display: flex;
                  align-items: center;
                }

                .info-title::before {
                  content: '👤';
                  margin-right: 8px;
                }

                .info-grid {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 16px;
                }

                .info-item {
                  background: white;
                  padding: 12px 16px;
                  border-radius: 8px;
                  border: 1px solid #e2e8f0;
                }

                .info-label {
                  font-size: 12px;
                  font-weight: 500;
                  color: #64748b;
                  text-transform: uppercase;
                  letter-spacing: 0.5px;
                  margin-bottom: 4px;
                }

                .info-value {
                  font-size: 14px;
                  font-weight: 600;
                  color: #1f2937;
                }

                .instructions-section {
                  background: linear-gradient(135deg, ${primaryColor}08 0%, ${secondaryColor}08 100%);
                  border: 1px solid ${primaryColor}20;
                  border-radius: 16px;
                  padding: 24px;
                }

                .instructions-title {
                  font-size: 18px;
                  font-weight: 600;
                  color: #1f2937;
                  margin-bottom: 16px;
                  display: flex;
                  align-items: center;
                }

                .instructions-title::before {
                  content: '📱';
                  margin-right: 8px;
                }

                .instructions-list {
                  list-style: none;
                  padding: 0;
                  margin: 0;
                }

                .instruction-item {
                  display: flex;
                  align-items: flex-start;
                  margin-bottom: 12px;
                  font-size: 14px;
                  line-height: 1.5;
                  color: #475569;
                }

                .instruction-number {
                  background: ${primaryColor};
                  color: white;
                  width: 20px;
                  height: 20px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 12px;
                  font-weight: 600;
                  margin-right: 12px;
                  flex-shrink: 0;
                  margin-top: 1px;
                }

                .footer {
                  background: #f8fafc;
                  padding: 20px 30px;
                  border-top: 1px solid #e2e8f0;
                  text-align: center;
                }

                .footer-text {
                  font-size: 12px;
                  color: #64748b;
                  font-weight: 500;
                }

                .footer-highlight {
                  color: ${primaryColor};
                  font-weight: 600;
                }

                @media (max-width: 480px) {
                  .container {
                    margin: 0;
                    border-radius: 0;
                  }

                  .header {
                    padding: 30px 20px 20px;
                  }

                  .content {
                    padding: 30px 20px;
                  }

                  .info-grid {
                    grid-template-columns: 1fr;
                  }

                  .qr-code {
                    width: 150px;
                    height: 150px;
                  }
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="header-content">
                    <div class="logo-section">
                      <div class="logo">${(employe.entreprise?.nom || 'E').charAt(0).toUpperCase()}</div>
                    </div>
                    <h1 class="title">Carte de Pointage</h1>
                    <p class="subtitle">${employe.entreprise?.nom || 'Entreprise'}</p>
                  </div>
                </div>

                <div class="content">
                  <div class="qr-section">
                    <div class="qr-frame">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeData)}"
                        alt="QR Code de pointage"
                        class="qr-code"
                      />
                    </div>
                    <p class="qr-label">Scannez ce code pour pointer</p>
                  </div>

                  <div class="info-section">
                    <h2 class="info-title">Informations Employé</h2>
                    <div class="info-grid">
                      <div class="info-item">
                        <div class="info-label">Nom complet</div>
                        <div class="info-value">${employe.nomComplet}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Poste</div>
                        <div class="info-value">${employe.poste}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Type contrat</div>
                        <div class="info-value">${employe.typeContrat}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">ID Employé</div>
                        <div class="info-value">#${employe.id}</div>
                      </div>
                    </div>
                  </div>

                  <div class="instructions-section">
                    <h2 class="instructions-title">Comment utiliser cette carte</h2>
                    <ul class="instructions-list">
                      <li class="instruction-item">
                        <span class="instruction-number">1</span>
                        Présentez ce QR code devant la caméra du système de pointage
                      </li>
                      <li class="instruction-item">
                        <span class="instruction-number">2</span>
                        Assurez-vous que le code est bien visible et centré
                      </li>
                      <li class="instruction-item">
                        <span class="instruction-number">3</span>
                        Le pointage s'enregistre automatiquement à l'arrivée et au départ
                      </li>
                      <li class="instruction-item">
                        <span class="instruction-number">4</span>
                        Conservez cette carte en lieu sûr et ne la partagez pas
                      </li>
                    </ul>
                  </div>
                </div>

                <div class="footer">
                  <p class="footer-text">
                    <span class="footer-highlight">Note importante :</span> Cette carte est personnelle et ne doit pas être partagée.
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