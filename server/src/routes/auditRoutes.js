import { Router } from 'express';
import { auditController } from '../controllers/auditController.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();
router.use(authGuard);
router.get('/', auditController.list); // read-only, per FR-29/PRD scope

export default router;