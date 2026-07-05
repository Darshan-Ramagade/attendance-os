import { Router } from 'express';
import { reportController } from '../controllers/reportController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.get('/attendance', reportController.attendanceReport);
router.get('/percentage', reportController.percentageReport);

export default router;