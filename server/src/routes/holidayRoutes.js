import { Router } from 'express';
import { holidayController } from '../controllers/holidayController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.post('/', holidayController.create);
router.get('/', holidayController.list);
router.delete('/:id', holidayController.remove);

export default router;