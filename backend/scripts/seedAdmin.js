require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const bcrypt = require('bcrypt');
const userModel = require('../src/models/userModel');

const SALT_ROUNDS = 10;

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env'
    );
  }

  const existing = await userModel.findByEmail(email);

  if (existing) {
    console.log(`Admin user already exists: ${email}`);
    return;
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await userModel.create({
    email,
    password_hash,
    role: 'admin',
  });

  console.log(`Admin user created: ${user.email} (id: ${user.id})`);
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
