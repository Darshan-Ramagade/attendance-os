import { Router } from 'express';
import { subjectController } from '../controllers/subjectController.js';
import { authGuard } from '../middlewares/authGuard.js';
import { validate } from '../middlewares/validate.js';
import { subjectSchema } from '../validators/academicValidators.js';

const router = Router();
router.use(authGuard);
router.post('/', validate(subjectSchema), subjectController.create);
router.get('/', subjectController.list);
router.put('/:id', validate(subjectSchema), subjectController.update);
router.delete('/:id', subjectController.remove);

export default router;