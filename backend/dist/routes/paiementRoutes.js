import { Router } from 'express';
import { PaiementController } from '../controllers/PaiementController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new PaiementController();
router.get('/', authenticateToken, authorizeRoles('CAISSIER', 'ADMIN'), (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, authorizeRoles('CAISSIER', 'ADMIN'), (req, res) => controller.getById(req, res));
router.post('/', authenticateToken, authorizeRoles('CAISSIER'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('CAISSIER'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('CAISSIER'), (req, res) => controller.delete(req, res));
// Additional routes
router.get('/bulletin/:bulletinId', authenticateToken, authorizeRoles('CAISSIER', 'ADMIN'), (req, res) => controller.getByBulletin(req, res));
router.get('/entreprise/:entrepriseId', authenticateToken, authorizeRoles('CAISSIER', 'ADMIN'), (req, res) => controller.getByEntreprise(req, res));
router.get('/:id/pdf', authenticateToken, authorizeRoles('CAISSIER', 'ADMIN'), (req, res) => controller.generatePDF(req, res));
export default router;
//# sourceMappingURL=paiementRoutes.js.map