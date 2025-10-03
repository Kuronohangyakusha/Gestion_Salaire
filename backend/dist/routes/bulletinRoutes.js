import { Router } from 'express';
import { BulletinController } from '../controllers/BulletinController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new BulletinController();
router.get('/', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getById(req, res));
router.post('/', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('ADMIN'), (req, res) => controller.delete(req, res));
// Additional routes
router.get('/cycle/:cycleId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getByCycle(req, res));
router.get('/employe/:employeId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getByEmploye(req, res));
router.get('/entreprise/:entrepriseId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getByEntreprise(req, res));
router.put('/:id/mark-paid', authenticateToken, authorizeRoles('CAISSIER'), (req, res) => controller.markAsPaid(req, res));
router.get('/:id/pdf', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.generatePDF(req, res));
export default router;
//# sourceMappingURL=bulletinRoutes.js.map