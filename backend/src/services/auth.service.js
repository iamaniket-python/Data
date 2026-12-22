import { createHash, randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { ApiError } from '../utils/http.js';

export const sha256 = (value) => createHash('sha256').update(value).digest('hex');
// Compared when the email is unknown, so both failures take similar time.
const dummyHash = bcrypt.hashSync(randomUUID(), 12);

async function issueTokens(admin) {
  const access = jwt.sign({ sub: admin.id, role: admin.role }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refresh = jwt.sign({ sub: admin.id, jti: randomUUID() }, env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  await query(
    `INSERT INTO refresh_tokens (token_hash, admin_id, expires_at) VALUES ($1, $2, now() + interval '7 days')`,
    [sha256(refresh), admin.id],
  );
  return { access, refresh };
}

export async function login({ email, password }) {
  const { rows } = await query('SELECT * FROM admins WHERE email = $1', [email.toLowerCase()]);
  const matches = await bcrypt.compare(password, rows[0]?.password_hash ?? dummyHash);
  if (!rows[0] || !matches) throw new ApiError(401, 'Invalid email or password');
  return issueTokens(rows[0]);
}

export async function rotate(token) {
  try {
    jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Session expired');
  }
  // One statement, so a refresh token can be used only once.
  const { rows } = await query(
    `UPDATE refresh_tokens r SET revoked_at = now() FROM admins a
     WHERE r.token_hash = $1 AND r.revoked_at IS NULL AND r.expires_at > now() AND a.id = r.admin_id
     RETURNING a.id, a.role`,
    [sha256(token)],
  );
  if (!rows[0]) throw new ApiError(401, 'Session expired');
  return issueTokens(rows[0]);
}

export const revoke = (token) =>
  query('UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1', [sha256(token)]);
