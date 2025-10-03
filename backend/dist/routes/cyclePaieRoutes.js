import { Router } from 'express';
import { CyclePaieController } from '../controllers/CyclePaieController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new CyclePaieController();
router.get('/', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getById(req, res));
router.post('/', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.delete(req, res));
// Additional routes
router.get('/entreprise/:entrepriseId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getByEntreprise(req, res));
router.post('/:id/generate-bulletins', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.generateBulletins(req, res));
router.put('/:id/close', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.closeCycle(req, res));
export default router;
//# sourceMappingURL=cyclePaieRoutes.js.map