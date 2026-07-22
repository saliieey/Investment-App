import { Router } from 'express';
import { WalletController } from '../controllers/wallet.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

// All wallet routes require authentication
router.use(authenticate);

router.get('/transactions', WalletController.getTransactions);
router.get('/roi-history', WalletController.getRoiHistory);
router.get('/referral-history', WalletController.getReferralHistory);
router.get('/overview', WalletController.getWalletOverview);

export default router;
