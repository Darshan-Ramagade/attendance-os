import { Router } from 'express';
import { backupController } from '../controllers/backupController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);
router.get('/export', backupController.export);

export default router;