import mongoose from 'mongoose';
import { envConfig } from '../src/config/env.config.js';
import { User } from '../src/models/user.model.js';

const email = process.argv[2];

if (!email) {
  console.log('Usage: node scripts/makeAdmin.js <user_email>');
  process.exit(1);
}

const promoteToAdmin = async () => {
  try {
    await mongoose.connect(envConfig.mongodbUri);
    console.log('Connected to MongoDB Atlas...');

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.error(`User with email "${email}" not found.`);
      process.exit(1);
    }

    user.role = 'ADMIN';
    await user.save();

    console.log(`Success! User "${user.name}" (${user.email}) has been promoted to role: ADMIN`);
    process.exit(0);
  } catch (error) {
    console.error('Error promoting user:', error.message);
    process.exit(1);
  }
};

promoteToAdmin();
