import { Router } from 'express';
import { EntrepriseController } from '../controllers/EntrepriseController.js';
import { DashboardController } from '../controllers/DashboardController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new EntrepriseController();
const dashboardController = new DashboardController();
router.get('/', authenticateToken, authorizeRoles('SUPER_ADMIN'), (req, res) => controller.getAll(req, res));
router.post('/', authenticateToken, authorizeRoles('SUPER_ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN'), (req, res) => controller.delete(req, res));
// Additional routes for enterprise data
router.get('/:id/employees', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getEmployees(req, res));
router.get('/:id/users', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getUsers(req, res));
router.get('/:id/payments', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getPayments(req, res));
// Dashboard routes
router.get('/:entrepriseId/dashboard/kpis', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => dashboardController.getKPIs(req, res));
router.get('/:entrepriseId/dashboard/payroll-chart', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => dashboardController.getPayrollChart(req, res));
router.get('/:entrepriseId/dashboard/upcoming-payments', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => dashboardController.getUpcomingPayments(req, res));
// Get by id route (moved to the end to avoid conflict with specific routes)
router.get('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER'), (req, res) => controller.getById(req, res));
export default router;
//# sourceMappingURL=entrepriseRoutes.js.map