import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';
import { USER_ROLES } from '../constants/app.constants.js';

const router = Router();

// Protect admin routes with authentication & role check
router.use(authenticate);
router.use(authorizeRoles(USER_ROLES.ADMIN));

router.post('/trigger-roi-cron', AdminController.triggerRoiCron);

export default router;
