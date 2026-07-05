import { Router } from 'express';
import { rosterController } from '../controllers/rosterController.js';
import { authGuard } from '../middlewares/authGuard.js';
import { uploadRoster } from '../middlewares/uploadMiddleware.js';

const router = Router();
router.use(authGuard);

router.post('/preview/file', (req, res, next) => {
  uploadRoster(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
}, rosterController.preview);

router.post('/preview/paste', rosterController.previewPaste);
router.post('/commit', rosterController.commit);
router.get('/:divisionId', rosterController.list);

export default router;