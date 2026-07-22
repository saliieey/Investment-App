import { User } from '../models/user.model.js';

export class UserRepository {
  /**
   * Find user by email address
   * @param {string} email 
   * @param {boolean} includePassword 
   * @returns {Promise<Object|null>}
   */
  static async findByEmail(email, includePassword = false) {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+password');
    }
    return query.lean({ virtuals: true });
  }

  /**
   * Find user by ID
   * @param {string} id 
   * @param {boolean} lean 
   * @returns {Promise<Object|null>}
   */
  static async findById(id, lean = true) {
    const query = User.findById(id);
    return lean ? query.lean({ virtuals: true }) : query;
  }

  /**
   * Find user by referral code
   * @param {string} referralCode 
   * @returns {Promise<Object|null>}
   */
  static async findByReferralCode(referralCode) {
    return User.findOne({ referralCode: referralCode.toUpperCase() }).lean({ virtuals: true });
  }

  /**
   * Create a new user record
   * @param {Object} userData 
   * @param {Object} [session=null] 
   * @returns {Promise<Object>}
   */
  static async createUser(userData, session = null) {
    const options = session ? { session } : {};
    const user = new User(userData);
    await user.save(options);
    return user.toObject({ virtuals: true });
  }

  /**
   * Update user wallet and financial counters atomically
   * @param {string} userId 
   * @param {Object} updateOps - e.g. { $inc: { walletBalance: 100 } }
   * @param {Object} [session=null] 
   * @returns {Promise<Object>}
   */
  static async updateFinancials(userId, updateOps, session = null) {
    const options = { new: true, runValidators: true };
    if (session) options.session = session;

    return User.findByIdAndUpdate(userId, updateOps, options).lean({ virtuals: true });
  }

  /**
   * Find direct referrals of a user
   * @param {string} sponsorId 
   * @returns {Promise<Array>}
   */
  static async findDirectReferrals(sponsorId) {
    return User.find({ referredBy: sponsorId })
      .select('name email referralCode walletBalance totalInvested createdAt')
      .lean({ virtuals: true });
  }
}
