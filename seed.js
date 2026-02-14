const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');

dotenv.config();

const createDefaultAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const adminExists = await Admin.findOne({ email: process.env.ADMIN_EMAIL || 'admin@cloudkitchen.com' });

    if (adminExists) {
      console.log('Admin already exists');
      process.exit();
    }

    // Create default admin
    const admin = await Admin.create({
      email: process.env.ADMIN_EMAIL || 'admin@cloudkitchen.com',
      password: process.env.ADMIN_PASSWORD || 'admin123'
    });

    console.log('✅ Default admin created successfully');
    console.log('Email:', admin.email);
    console.log('Password:', process.env.ADMIN_PASSWORD || 'admin123');
    
    process.exit();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

createDefaultAdmin();
