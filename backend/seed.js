// Creates the first admin user. Run once: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./db');

(async () => {
  const email = process.env.ADMIN_EMAIL || 'admin@shop.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin123!';
  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length) console.log('Admin already exists:', email);
  else {
    const hash = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO users (name,email,password_hash,role) VALUES ('Admin',?,?,'admin')", [email, hash]);
    console.log('Admin created ->', email, '/', password);
  }
  process.exit(0);
})();
