import { Router } from 'express';
import { PointageController } from '../controllers/PointageController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new PointageController();
router.get('/', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getById(req, res));
router.post('/', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.delete(req, res));
// Additional routes
router.get('/employe/:employeId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getByEmploye(req, res));
router.get('/entreprise/:entrepriseId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.getByEntreprise(req, res));
router.get('/check-today/:employeId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.checkTodayAttendance(req, res));
router.post('/mark-absent', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.markAbsent(req, res));
router.get('/qr-code/:employeId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.generateQRCode(req, res));
router.post('/validate-qr', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER', 'VIGILE'), (req, res) => controller.validateQRCode(req, res));
router.post('/mark-absents/:entrepriseId', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.markAbsentsForToday(req, res));
router.get('/monthly-stats/:employeId/:year/:month', authenticateToken, authorizeRoles('ADMIN', 'CAISSIER'), (req, res) => controller.getMonthlyStats(req, res));
export default router;
//# sourceMappingURL=pointageRoutes.js.map