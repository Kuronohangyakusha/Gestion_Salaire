import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import 'dotenv/config';
import entrepriseRoutes from './routes/entrepriseRoutes.js';
import utilisateurRoutes from './routes/utilisateurRoutes.js';
import employeRoutes from './routes/employeRoutes.js';
import paiementRoutes from './routes/paiementRoutes.js';
import cyclePaieRoutes from './routes/cyclePaieRoutes.js';
import bulletinRoutes from './routes/bulletinRoutes.js';
import pointageRoutes from './routes/pointageRoutes.js';
const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // Frontend URL
        methods: ["GET", "POST"]
    }
});
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/api/entreprises', entrepriseRoutes);
app.use('/api/utilisateurs', utilisateurRoutes);
app.use('/api/employes', employeRoutes);
app.use('/api/paiements', paiementRoutes);
app.use('/api/cycles-paie', cyclePaieRoutes);
app.use('/api/bulletins', bulletinRoutes);
app.use('/api/pointages', pointageRoutes);
// Make io available in routes
app.set('io', io);
// WebSocket connection handling
io.on('connection', (socket) => {
    // Join enterprise room
    socket.on('join-enterprise', (enterpriseId) => {
        socket.join(`enterprise-${enterpriseId}`);
    });
    socket.on('disconnect', () => {
        // Client disconnected
    });
});
// Export io for use in controllers
export { io };
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map