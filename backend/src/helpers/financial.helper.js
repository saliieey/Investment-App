/**
 * Rounds monetary amounts to 2 decimal places consistently across the application
 * @param {number} amount 
 * @returns {number}
 */
export const roundCurrency = (amount) => {
  if (typeof amount !== 'number' || isNaN(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
};
