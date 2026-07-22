import crypto from 'crypto';

/**
 * Generates a clean, unique 8-character uppercase alphanumeric referral code
 * @returns {string} e.g. "REF8X92K"
 */
export const generateReferralCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluded ambiguous chars like I, O, 0, 1
  let result = 'REF';
  const randomBytes = crypto.randomBytes(5);
  for (let i = 0; i < 5; i++) {
    result += chars[randomBytes[i] % chars.length];
  }
  return result;
};
