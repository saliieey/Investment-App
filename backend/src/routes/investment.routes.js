import { Router } from 'express';
import { InvestmentController } from '../controllers/investment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createInvestmentSchema } from '../validators/investment.validator.js';

const router = Router();

// All investment routes require authentication
router.use(authenticate);

router.post('/', validate(createInvestmentSchema), InvestmentController.createInvestment);
router.get('/', InvestmentController.getUserInvestments);
router.get('/summary', InvestmentController.getSummary);

export default router;
