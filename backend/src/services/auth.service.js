import { UserRepository } from '../repositories/user.repository.js';
import { generateReferralCode } from '../helpers/referralCode.helper.js';
import { generateToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { HTTP_STATUS } from '../constants/http.constants.js';
import { User } from '../models/user.model.js';

export class AuthService {
  /**
   * Register a new user with referral tracking & sponsorsPath initialization
   */
  static async register({ name, email, password, referralCode }) {
    // 1. Duplicate email check
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'User with this email already exists');
    }

    // 2. Generate unique referral code for the new user
    let newReferralCode = generateReferralCode();
    let codeExists = await UserRepository.findByReferralCode(newReferralCode);
    while (codeExists) {
      newReferralCode = generateReferralCode();
      codeExists = await UserRepository.findByReferralCode(newReferralCode);
    }

    // 3. Resolve sponsor & sponsorsPath
    let referredBy = null;
    let sponsorsPath = [];

    if (referralCode) {
      const sponsor = await UserRepository.findByReferralCode(referralCode);
      if (!sponsor) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid referral code provided');
      }
      referredBy = sponsor._id;
      // Prepend or extend ancestor chain
      sponsorsPath = sponsor.sponsorsPath ? [...sponsor.sponsorsPath, sponsor._id] : [sponsor._id];
    }

    // 4. Create user record
    const user = await UserRepository.createUser({
      name,
      email,
      password,
      referralCode: newReferralCode,
      referredBy,
      sponsorsPath,
    });

    // 5. Generate JWT token
    const token = generateToken({ id: user._id, role: user.role });

    // Remove password from returned response
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  /**
   * Authenticate user with credentials
   */
  static async login({ email, password }) {
    // 1. Fetch user by email including password field
    const userDoc = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!userDoc) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
    }

    // 2. Verify password candidate
    const isPasswordValid = await userDoc.comparePassword(password);
    if (!isPasswordValid) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
    }

    // 3. Generate JWT token
    const token = generateToken({ id: userDoc._id, role: userDoc.role });

    const userObj = userDoc.toObject({ virtuals: true });
    delete userObj.password;

    return {
      user: userObj,
      token,
    };
  }

  /**
   * Get user profile by ID
   */
  static async getProfile(userId) {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User profile not found');
    }
    return user;
  }
}
