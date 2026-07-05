import { Router } from 'express';
import { teacherController } from '../controllers/teacherController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);

router.get('/me', teacherController.getProfile);
router.put('/me', teacherController.updateProfile);
router.put('/me/settings', teacherController.updateSettings);
router.put('/me/password', teacherController.changePassword);

export default router;