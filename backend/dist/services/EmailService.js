import nodemailer from 'nodemailer';
export class EmailService {
    transporter;
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }
    async sendUserCredentials(email, password, role, entrepriseName) {
        const mailOptions = {
            from: process.env.SMTP_USER,
            to: email,
            subject: 'Vos informations de connexion - Gestion Salaire',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Bienvenue sur Gestion Salaire</h2>
          <p>Bonjour,</p>
          <p>Votre compte utilisateur a été créé avec succès. Voici vos informations de connexion :</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Email :</strong> ${email}</p>
            <p><strong>Mot de passe :</strong> ${password}</p>
            <p><strong>Rôle :</strong> ${role}</p>
            ${entrepriseName ? `<p><strong>Entreprise :</strong> ${entrepriseName}</p>` : ''}
          </div>
          <p style="color: #d32f2f; font-weight: bold;">
            ⚠️ Veuillez changer votre mot de passe lors de votre première connexion.
          </p>
          <p>Vous pouvez vous connecter à l'application à l'adresse suivante :</p>
          <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="color: #1976d2;">Accéder à l'application</a></p>
          <p>Cordialement,<br>L'équipe Gestion Salaire</p>
        </div>
      `,
        };
        try {
            await this.transporter.sendMail(mailOptions);
        }
        catch (error) {
            throw error;
        }
    }
}
//# sourceMappingURL=EmailService.js.map