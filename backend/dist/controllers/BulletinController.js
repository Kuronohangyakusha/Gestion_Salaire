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
            const primaryColor = bulletin.employe.entreprise?.couleurPrimaire || '#4F46E5';
            const secondaryColor = bulletin.employe.entreprise?.couleurSecondaire || '#7C3AED';
            const html = `
        <!DOCTYPE html>
        <html lang="fr">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bulletin de Paie - ${bulletin.employe.nomComplet}</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }

              body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: #f8fafc;
                color: #1f2937;
                line-height: 1.6;
              }

              .container {
                max-width: 800px;
                margin: 0 auto;
                background: white;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
              }

              .header {
                background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%);
                padding: 40px 40px 30px;
                color: white;
                position: relative;
                overflow: hidden;
              }

              .header::before {
                content: '';
                position: absolute;
                top: 0;
                right: 0;
                width: 200px;
                height: 200px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 50%;
                transform: translate(50%, -50%);
              }

              .header-content {
                position: relative;
                z-index: 1;
                text-align: center;
              }

              .company-logo {
                width: 70px;
                height: 70px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 16px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 28px;
                font-weight: bold;
                margin-bottom: 16px;
              }

              .document-title {
                font-size: 32px;
                font-weight: 700;
                margin-bottom: 8px;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }

              .period-info {
                font-size: 16px;
                font-weight: 400;
                opacity: 0.9;
              }

              .content {
                padding: 40px;
              }

              .employee-section {
                background: #f8fafc;
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 32px;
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
                content: '👤';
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
                font-size: 16px;
                font-weight: 600;
                color: #1f2937;
              }

              .salary-section {
                background: linear-gradient(135deg, ${primaryColor}05 0%, ${secondaryColor}05 100%);
                border: 2px solid ${primaryColor}20;
                border-radius: 16px;
                padding: 32px;
                margin-bottom: 32px;
              }

              .salary-title {
                font-size: 20px;
                font-weight: 600;
                color: #1f2937;
                margin-bottom: 24px;
                text-align: center;
              }

              .salary-title::before {
                content: '💰';
                margin-right: 8px;
              }

              .salary-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 24px;
                margin-bottom: 24px;
              }

              .salary-item {
                background: white;
                padding: 20px;
                border-radius: 12px;
                border: 1px solid #e2e8f0;
                text-align: center;
              }

              .salary-label {
                font-size: 14px;
                font-weight: 500;
                color: #64748b;
                margin-bottom: 8px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }

              .salary-amount {
                font-size: 24px;
                font-weight: 700;
                color: #1f2937;
              }

              .salary-item.brut {
                background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
                border-color: #16a34a;
              }

              .salary-item.deductions {
                background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
                border-color: #dc2626;
              }

              .salary-item.net {
                grid-column: 1 / -1;
                background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%);
                color: white;
                border: none;
              }

              .salary-item.net .salary-label {
                color: rgba(255, 255, 255, 0.9);
              }

              .salary-item.net .salary-amount {
                color: white;
                font-size: 32px;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }

              .footer {
                background: #f8fafc;
                padding: 24px 40px;
                border-top: 1px solid #e2e8f0;
                text-align: center;
              }

              .footer-text {
                font-size: 12px;
                color: #64748b;
                font-weight: 500;
              }

              .footer-company {
                font-weight: 600;
                color: ${primaryColor};
              }

              @media (max-width: 640px) {
                .header {
                  padding: 30px 20px 20px;
                }

                .content {
                  padding: 20px;
                }

                .salary-grid {
                  grid-template-columns: 1fr;
                }

                .salary-item.net {
                  grid-column: 1;
                }

                .info-grid {
                  grid-template-columns: 1fr;
                }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="header-content">
                  <div class="company-logo">${bulletin.employe.entreprise?.nom?.charAt(0).toUpperCase() || 'E'}</div>
                  <h1 class="document-title">Bulletin de Paie</h1>
                  <p class="period-info">${bulletin.cycle.annee} - ${String(bulletin.cycle.mois).padStart(2, '0')}</p>
                </div>
              </div>

              <div class="content">
                <div class="employee-section">
                  <h2 class="section-title">Informations Employé</h2>
                  <div class="info-grid">
                    <div class="info-item">
                      <div class="info-label">Nom complet</div>
                      <div class="info-value">${bulletin.employe.nomComplet}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">Poste</div>
                      <div class="info-value">${bulletin.employe.poste}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">Type contrat</div>
                      <div class="info-value">${bulletin.employe.typeContrat}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">Entreprise</div>
                      <div class="info-value">${bulletin.employe.entreprise.nom}</div>
                    </div>
                    ${bulletin.employe.typeContrat === 'JOURNALIER' && bulletin.joursTravailles ? `
                    <div class="info-item">
                      <div class="info-label">Jours travaillés</div>
                      <div class="info-value">${bulletin.joursTravailles}</div>
                    </div>
                    ` : ''}
                    ${bulletin.employe.typeContrat === 'JOURNALIER' ? `
                    <div class="info-item">
                      <div class="info-label">Taux journalier</div>
                      <div class="info-value">${bulletin.employe.montantBase.toLocaleString('fr-FR')} XOF</div>
                    </div>
                    ` : ''}
                    ${bulletin.employe.typeContrat === 'HONORAIRE' && bulletin.joursTravailles ? `
                    <div class="info-item">
                      <div class="info-label">Heures travaillées</div>
                      <div class="info-value">${bulletin.joursTravailles}h</div>
                    </div>
                    ` : ''}
                    ${bulletin.employe.typeContrat === 'HONORAIRE' ? `
                    <div class="info-item">
                      <div class="info-label">Taux horaire</div>
                      <div class="info-value">${bulletin.employe.montantBase.toLocaleString('fr-FR')} XOF</div>
                    </div>
                    ` : ''}
                  </div>
                </div>

                <div class="salary-section">
                  <h2 class="salary-title">Détail des Rémunérations</h2>
                  <div class="salary-grid">
                    <div class="salary-item brut">
                      <div class="salary-label">Montant Brut</div>
                      <div class="salary-amount">${bulletin.brut.toLocaleString('fr-FR')} XOF</div>
                    </div>
                    <div class="salary-item deductions">
                      <div class="salary-label">Déductions</div>
                      <div class="salary-amount">${bulletin.deductions.toLocaleString('fr-FR')} XOF</div>
                    </div>
                    <div class="salary-item net">
                      <div class="salary-label">Net à Payer</div>
                      <div class="salary-amount">${bulletin.netAPayer.toLocaleString('fr-FR')} XOF</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="footer">
                <p class="footer-text">
                  Document généré par <span class="footer-company">${bulletin.employe.entreprise.nom}</span> le ${new Date().toLocaleDateString('fr-FR')}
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