import { z } from 'zod';
import { DEFAULT_INVESTMENT_RULES } from '../constants/app.constants.js';

export const createInvestmentSchema = z.object({
  amount: z
    .number({ required_error: 'Investment amount is required' })
    .positive('Investment amount must be positive')
    .min(
      DEFAULT_INVESTMENT_RULES.MIN_INVESTMENT_AMOUNT,
      `Minimum investment amount is $${DEFAULT_INVESTMENT_RULES.MIN_INVESTMENT_AMOUNT}`
    ),
});
