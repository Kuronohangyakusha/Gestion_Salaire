import { Router } from 'express';
import { EntrepriseController } from '../controllers/EntrepriseController.js';
import { DashboardController } from '../controllers/DashboardController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import multer from 'multer';
import path from 'path';
const router = Router();
const controller = new EntrepriseController();
const dashboardController = new DashboardController();
// Configure multer for logo upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/logos/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage });
router.get('/', authenticateToken, authorizeRoles('SUPER_ADMIN'), (req, res) => controller.getAll(req, res));
router.post('/', authenticateToken, authorizeRoles('SUPER_ADMIN'), upload.single('logo'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), upload.single('logo'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN'), (req, res) => controller.delete(req, res));
// Additional routes for enterprise data
router.get('/:id/employees', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getEmployees(req, res));
router.get('/:id/users', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.getUsers(req, res));
router.get('/:id/payments', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getPayments(req, res));
// Dashboard routes
router.get('/:entrepriseId/dashboard/kpis', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => dashboardController.getKPIs(req, res));
router.get('/:entrepriseId/dashboard/payroll-chart', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => dashboardController.getPayrollChart(req, res));
router.get('/:entrepriseId/dashboard/upcoming-payments', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => dashboardController.getUpcomingPayments(req, res));
// Get by id route (moved to the end to avoid conflict with specific routes)
router.get('/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.getById(req, res));
export default router;
//# sourceMappingURL=entrepriseRoutes.js.map