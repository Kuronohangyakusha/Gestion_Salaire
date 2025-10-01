import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import entrepriseRoutes from './routes/entrepriseRoutes.js';
import utilisateurRoutes from './routes/utilisateurRoutes.js';
import employeRoutes from './routes/employeRoutes.js';
import paiementRoutes from './routes/paiementRoutes.js';
import cyclePaieRoutes from './routes/cyclePaieRoutes.js';
import bulletinRoutes from './routes/bulletinRoutes.js';
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use('/api/entreprises', entrepriseRoutes);
app.use('/api/utilisateurs', utilisateurRoutes);
app.use('/api/employes', employeRoutes);
app.use('/api/paiements', paiementRoutes);
app.use('/api/cycles-paie', cyclePaieRoutes);
app.use('/api/bulletins', bulletinRoutes);
app.listen(3000, () => {
    console.log("🚀 Server running on http://localhost:3000");
});
//# sourceMappingURL=index.js.map