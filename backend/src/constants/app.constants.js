export const USER_ROLES = Object.freeze({
  USER: 'USER',
  ADMIN: 'ADMIN',
});

export const USER_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
});

export const INVESTMENT_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

export const TRANSACTION_TYPES = Object.freeze({
  INVESTMENT: 'INVESTMENT',
  ROI_PAYOUT: 'ROI_PAYOUT',
  REFERRAL_BONUS: 'REFERRAL_BONUS',
  WITHDRAWAL: 'WITHDRAWAL',
  DEPOSIT: 'DEPOSIT',
});

export const TRANSACTION_STATUS = Object.freeze({
  COMPLETED: 'COMPLETED',
  PENDING: 'PENDING',
  FAILED: 'FAILED',
});

// Multi-Level Referral Commissions Structure (Levels 1 to 5)
export const REFERRAL_COMMISSIONS = Object.freeze([
  { level: 1, percentage: 5.0 }, // 5% for Level 1 direct referral
  { level: 2, percentage: 3.0 }, // 3% for Level 2
  { level: 3, percentage: 2.0 }, // 2% for Level 3
  { level: 4, percentage: 1.0 }, // 1% for Level 4
  { level: 5, percentage: 0.5 }, // 0.5% for Level 5
]);

export const DEFAULT_INVESTMENT_RULES = Object.freeze({
  MIN_INVESTMENT_AMOUNT: 100,
  DEFAULT_DAILY_ROI_PERCENTAGE: 1.5,
  DEFAULT_DURATION_DAYS: 200,
});
