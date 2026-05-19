require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = 'abrhamaye21@gmail.com';
const ADMIN_PASSWORD = 'aye21com';
const ADMIN_NAME = 'Admin';
const ADMIN_PHONE = '+251900000000';

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected.');

    // Inline schema to avoid circular dep issues in script
    const userSchema = new mongoose.Schema({
      name: String,
      email: { type: String, unique: true },
      phone: String,
      passwordHash: String,
      role: String,
      emailVerified: { type: Boolean, default: true },
      isActive: { type: Boolean, default: true },
      tinVerified: { type: Boolean, default: false },
      savedProperties: [],
      featuredPlan: {},
    }, { timestamps: true });

    const User = mongoose.models.User || mongoose.model('User', userSchema);

    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        existing.emailVerified = true;
        await existing.save();
        console.log('✅ Existing user promoted to admin.');
      } else {
        console.log('✅ Admin already exists. No changes made.');
      }
      await mongoose.disconnect();
      return;
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      phone: ADMIN_PHONE,
      passwordHash,
      role: 'admin',
      emailVerified: true,
      isActive: true,
    });

    console.log('✅ Admin user created successfully!');
    console.log(`   Email:    ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   Role:     admin`);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

seed();
