import { Router } from 'express';
import { attendanceController } from '../controllers/attendanceController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.get('/session', attendanceController.getOrCreateSession);
router.patch('/records/:id', attendanceController.updateRecord);
router.post('/sessions/:id/bulk-mark', attendanceController.bulkMark);
router.post('/sessions/:id/finalize', attendanceController.finalize);
router.post('/sessions/:id/reopen', attendanceController.reopen);
router.post('/sessions/:id/resync', attendanceController.resyncRoster);

export default router;