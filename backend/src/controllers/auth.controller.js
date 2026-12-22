import { env } from '../config/env.js';
import { query } from '../config/db.js';
import * as auth from '../services/auth.service.js';
import { ApiError, send } from '../utils/http.js';

const base = { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax' };
const accessCookie = { ...base, path: '/' };
const refreshCookie = { ...base, path: '/api/v1/auth' };

function setCookies(res, { access, refresh }) {
  res.cookie('access_token', access, { ...accessCookie, maxAge: 15 * 60_000 });
  res.cookie('refresh_token', refresh, { ...refreshCookie, maxAge: 7 * 86_400_000 });
}

export async function login(req, res) {
  setCookies(res, await auth.login(req.body));
  send(res, null, { message: 'Logged in' });
}

export async function refresh(req, res) {
  setCookies(res, await auth.rotate(req.cookies.refresh_token ?? ''));
  send(res, null, { message: 'Session refreshed' });
}

export async function logout(req, res) {
  await auth.revoke(req.cookies.refresh_token ?? '');
  res.clearCookie('access_token', accessCookie);
  res.clearCookie('refresh_token', refreshCookie);
  send(res, null, { message: 'Logged out' });
}

export async function me(req, res) {
  const { rows } = await query('SELECT id, email, role FROM admins WHERE id = $1', [req.user.sub]);
  if (!rows[0]) throw new ApiError(401, 'Authentication required');
  send(res, rows[0]);
}
