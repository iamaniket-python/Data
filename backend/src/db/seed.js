import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';

const skills = {
  'Programming Languages': ['Python', 'JavaScript', 'TypeScript'],
  Backend: ['Node.js', 'Express.js', 'Django', 'REST APIs'],
  Frontend: ['React.js', 'Next.js', 'HTML', 'CSS', 'Tailwind'],
  Database: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'],
  Tools: ['Git', 'GitHub', 'Docker', 'Postman'],
  Cloud: ['AWS', 'Vercel', 'Render'],
};

function readAdminCredentials() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address');
  }
  // bcrypt ignores everything after 72 bytes.
  if (!password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('ADMIN_PASSWORD must be 12+ characters and at most 72 bytes');
  }
  return { email, password };
}

async function seed(client) {
  const { email, password } = readAdminCredentials();

  // There is one admin. Re-running never creates a second or resets the password.
  let { rows } = await client.query('SELECT id FROM admins LIMIT 1');
  if (rows.length === 0) {
    ({ rows } = await client.query(
      'INSERT INTO admins (email, password_hash) VALUES ($1, $2) RETURNING id',
      [email, await bcrypt.hash(password, 12)],
    ));
  }

  await client.query(
    `INSERT INTO profiles (admin_id, name, title, summary)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (admin_id) DO NOTHING`,
    [rows[0].id, 'Your Name', 'Full-Stack Developer', 'Edit this from the admin dashboard.'],
  );

  // Seed skills only into an empty table, so dashboard edits are never undone.
  const existing = await client.query('SELECT 1 FROM skill_categories LIMIT 1');
  if (existing.rowCount > 0) return;

  for (const [order, [category, names]] of Object.entries(skills).entries()) {
    const result = await client.query(
      'INSERT INTO skill_categories (name, sort_order) VALUES ($1, $2) RETURNING id',
      [category, order],
    );
    for (const [i, name] of names.entries()) {
      await client.query(
        'INSERT INTO skills (name, sort_order, category_id) VALUES ($1, $2, $3)',
        [name, i, result.rows[0].id],
      );
    }
  }
}

const client = await pool.connect();
try {
  await client.query('BEGIN');
  await seed(client);
  await client.query('COMMIT');
  console.log('Seed complete');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
