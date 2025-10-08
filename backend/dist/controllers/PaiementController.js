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
            const primaryColor = paiement.bulletin.employe.entreprise?.couleurPrimaire || '#4F46E5';
            const secondaryColor = paiement.bulletin.employe.entreprise?.couleurSecondaire || '#7C3AED';
            const html = `
        <!DOCTYPE html>
        <html lang="fr">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reçu de Paiement - ${paiement.bulletin.employe.nomComplet}</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }

              body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, ${primaryColor}10 0%, ${secondaryColor}10 100%);
                min-height: 100vh;
                padding: 40px 20px;
                color: #1f2937;
              }

              .container {
                max-width: 600px;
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
                background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="receipt-pattern" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="2" fill="white" opacity="0.1"/><circle cx="80" cy="80" r="2" fill="white" opacity="0.1"/><path d="M0 50 Q25 25 50 50 T100 50" stroke="white" stroke-width="1" opacity="0.05" fill="none"/></pattern></defs><rect width="100" height="100" fill="url(%23receipt-pattern)"/></svg>');
                opacity: 0.6;
              }

              .header-content {
                position: relative;
                z-index: 1;
              }

              .receipt-icon {
                width: 60px;
                height: 60px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 16px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                margin-bottom: 16px;
              }

              .document-title {
                font-size: 28px;
                font-weight: 700;
                margin-bottom: 8px;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }

              .document-subtitle {
                font-size: 16px;
                font-weight: 400;
                opacity: 0.9;
              }

              .content {
                padding: 40px 30px;
              }

              .amount-section {
                text-align: center;
                margin-bottom: 32px;
              }

              .amount-frame {
                background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                border: 3px solid ${primaryColor}20;
                border-radius: 20px;
                padding: 32px;
                display: inline-block;
                margin-bottom: 16px;
                box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
              }

              .amount-label {
                font-size: 16px;
                font-weight: 500;
                color: #64748b;
                margin-bottom: 8px;
                text-transform: uppercase;
                letter-spacing: 1px;
              }

              .amount-value {
                font-size: 36px;
                font-weight: 700;
                color: ${primaryColor};
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }

              .amount-currency {
                font-size: 18px;
                font-weight: 600;
                color: #64748b;
                margin-left: 8px;
              }

              .info-section {
                background: #f8fafc;
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 24px;
                border: 1px solid #e2e8f0;
              }

              .section-title {
                font-size: 18px;
                font-weight: 600;
                color: #1f2937;
                margin-bottom: 16px;
                display: flex;
                align-items: center;
              }

              .section-title::before {
                content: '📄';
                margin-right: 8px;
              }

              .info-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 16px;
              }

              .info-item {
                background: white;
                padding: 16px;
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

              .payment-details {
                background: linear-gradient(135deg, ${primaryColor}08 0%, ${secondaryColor}08 100%);
                border: 1px solid ${primaryColor}20;
                border-radius: 16px;
                padding: 24px;
              }

              .payment-title {
                font-size: 18px;
                font-weight: 600;
                color: #1f2937;
                margin-bottom: 16px;
                display: flex;
                align-items: center;
              }

              .payment-title::before {
                content: '💳';
                margin-right: 8px;
              }

              .payment-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 16px;
              }

              .payment-item {
                background: white;
                padding: 16px;
                border-radius: 8px;
                border: 1px solid #e2e8f0;
                text-align: center;
              }

              .payment-label {
                font-size: 12px;
                font-weight: 500;
                color: #64748b;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 8px;
              }

              .payment-value {
                font-size: 16px;
                font-weight: 600;
                color: #1f2937;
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

              .receipt-number {
                position: absolute;
                top: 20px;
                right: 30px;
                background: rgba(255, 255, 255, 0.2);
                color: white;
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 500;
                letter-spacing: 0.5px;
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

                .payment-info {
                  grid-template-columns: 1fr;
                }

                .amount-value {
                  font-size: 28px;
                }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="receipt-number">#${paiement.id}</div>
                <div class="header-content">
                  <div class="receipt-icon">🧾</div>
                  <h1 class="document-title">Reçu de Paiement</h1>
                  <p class="document-subtitle">${paiement.bulletin.employe.nomComplet}</p>
                </div>
              </div>

              <div class="content">
                <div class="amount-section">
                  <div class="amount-frame">
                    <div class="amount-label">Montant Payé</div>
                    <div class="amount-value">
                      ${paiement.montant.toLocaleString('fr-FR')}
                      <span class="amount-currency">XOF</span>
                    </div>
                  </div>
                </div>

                <div class="info-section">
                  <h2 class="section-title">Informations Employé</h2>
                  <div class="info-grid">
                    <div class="info-item">
                      <div class="info-label">Nom complet</div>
                      <div class="info-value">${paiement.bulletin.employe.nomComplet}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">Poste</div>
                      <div class="info-value">${paiement.bulletin.employe.poste}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">Entreprise</div>
                      <div class="info-value">${paiement.bulletin.employe.entreprise.nom}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">Période</div>
                      <div class="info-value">${paiement.bulletin.cycle.annee}-${String(paiement.bulletin.cycle.mois).padStart(2, '0')}</div>
                    </div>
                  </div>
                </div>

                <div class="payment-details">
                  <h2 class="payment-title">Détails du Paiement</h2>
                  <div class="payment-info">
                    <div class="payment-item">
                      <div class="payment-label">Date</div>
                      <div class="payment-value">${paiement.date.toLocaleDateString('fr-FR')}</div>
                    </div>
                    <div class="payment-item">
                      <div class="payment-label">Mode</div>
                      <div class="payment-value">${paiement.mode}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="footer">
                <p class="footer-text">
                  Reçu généré par <span class="footer-highlight">${paiement.bulletin.employe.entreprise.nom}</span> le ${new Date().toLocaleDateString('fr-FR')}
                </p>
              </div>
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