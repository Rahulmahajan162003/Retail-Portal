const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

async function run() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected successfully');

    console.log('Searching for admin user...');
    const u = await User.findOne({ email: 'admin@nexgile.com' });
    console.log('Search result:', u ? 'Found' : 'Not Found');

    if (!u) {
      console.log('Attempting to create admin user...');
      const newUser = new User({
        email: 'admin@nexgile.com',
        password: 'password123',
        name: 'Admin User'
      });
      console.log('Saving user instance...');
      await newUser.save();
      console.log('Admin user created successfully');
    }
  } catch (err) {
    console.error('FATAL ERROR:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

run();
