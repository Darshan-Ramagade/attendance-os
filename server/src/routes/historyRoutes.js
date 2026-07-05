import { Router } from 'express';
import { historyController } from '../controllers/historyController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.get('/', historyController.query);
router.delete('/records/:id', historyController.softDelete);
router.get('/trash', historyController.listTrash);
router.post('/trash/:id/restore', historyController.restore);
router.delete('/trash/:id/purge', historyController.purge);
router.get('/audit-log', historyController.auditLog);

export default router;