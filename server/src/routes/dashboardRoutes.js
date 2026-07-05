import { Router } from 'express';
import { dashboardController } from '../controllers/dashboardController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);
router.get('/summary', dashboardController.getSummary);

export default router;