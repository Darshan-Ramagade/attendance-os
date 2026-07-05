import { Router } from 'express';
import { timetableController } from '../controllers/timetableController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.post('/', timetableController.create);
router.get('/', timetableController.list);
router.delete('/:id', timetableController.remove);

export default router;