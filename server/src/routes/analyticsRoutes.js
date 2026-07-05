import { Router } from 'express';
import { analyticsController } from '../controllers/analyticsController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.get('/overall', analyticsController.overall);
router.get('/subject-wise', analyticsController.subjectWise);
router.get('/student-wise', analyticsController.studentWise);
router.get('/class-average', analyticsController.classAverage);
router.get('/defaulters', analyticsController.defaulters);
router.get('/rankings', analyticsController.rankings);
router.get('/trend', analyticsController.monthlyTrend);

export default router;