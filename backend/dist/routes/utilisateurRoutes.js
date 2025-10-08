import { Router } from 'express';
import { UtilisateurController } from '../controllers/UtilisateurController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
const router = Router();
const controller = new UtilisateurController();
router.get('/', authenticateToken, (req, res) => controller.getAll(req, res));
router.get('/:id', authenticateToken, (req, res) => controller.getById(req, res));
router.post('/', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN'), (req, res) => controller.create(req, res));
router.put('/:id', authenticateToken, (req, res) => controller.update(req, res));
router.delete('/:id', authenticateToken, (req, res) => controller.delete(req, res));
// Auth routes (public)
router.post('/login', (req, res) => controller.login(req, res));
router.post('/register', authenticateToken, authorizeRoles('SUPER_ADMIN'), (req, res) => controller.register(req, res));
router.post('/refresh', (req, res) => controller.refreshToken(req, res));
router.post('/logout', authenticateToken, (req, res) => controller.logout(req, res));
export default router;
//# sourceMappingURL=utilisateurRoutes.js.map