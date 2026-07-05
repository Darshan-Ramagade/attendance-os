import { Router } from 'express';
import { divisionController } from '../controllers/divisionController.js';
import { authGuard } from '../middlewares/authGuard.js';
import { validate } from '../middlewares/validate.js';
import { divisionSchema } from '../validators/academicValidators.js';

const router = Router();
router.use(authGuard);
router.post('/', validate(divisionSchema), divisionController.create);
router.get('/', divisionController.list);
router.put('/:id', validate(divisionSchema), divisionController.update);
router.delete('/:id', divisionController.remove);

export default router;  