import { Router } from 'express';
import { CyclePaieController } from '../controllers/CyclePaieController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new CyclePaieController();
router.get('/', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER'), (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER'), (req, res) => controller.getById(req, res));
router.post('/', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.delete(req, res));
router.get('/entreprise/:entrepriseId', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER'), (req, res) => controller.getByEntreprise(req, res));
router.post('/:id/generate-bulletins', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.generateBulletins(req, res));
router.post('/:id/regenerate-bulletins', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.regenerateBulletins(req, res));
router.put('/:id/close', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.closeCycle(req, res));
export default router;
//# sourceMappingURL=cyclePaieRoutes.js.map