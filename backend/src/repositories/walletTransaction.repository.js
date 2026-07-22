import { WalletTransaction } from '../models/walletTransaction.model.js';

export class WalletTransactionRepository {
  /**
   * Create a new wallet transaction audit log entry
   */
  static async createTransaction(data, session = null) {
    const options = session ? { session } : {};
    const transaction = new WalletTransaction(data);
    await transaction.save(options);
    return transaction.toObject({ virtuals: true });
  }

  /**
   * Find transactions for a user with pagination & optional type filter
   */
  static async findUserTransactions(userId, { page = 1, limit = 10, type = null } = {}) {
    const query = { userId };
    if (type) {
      query.type = type;
    }

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      WalletTransaction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      WalletTransaction.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;
    return {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrevious: page > 1,
      },
    };
  }
}
