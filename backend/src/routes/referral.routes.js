import { Router } from 'express';
import { ReferralController } from '../controllers/referral.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// All referral endpoints require authentication
router.use(authenticate);

router.get('/tree', ReferralController.getReferralTree);
router.get('/direct', ReferralController.getDirectReferrals);
router.get('/summary', ReferralController.getReferralSummary);

export default router;
