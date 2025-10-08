import { Router } from 'express';
import { EmployeController } from '../controllers/EmployeController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new EmployeController();
router.get('/', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER'), (req, res) => controller.getById(req, res));
router.get('/:id/payments', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER'), (req, res) => controller.getPayments(req, res));
router.post('/', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.delete(req, res));
export default router;
//# sourceMappingURL=employeRoutes.js.map