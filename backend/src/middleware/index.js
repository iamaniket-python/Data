import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/http.js';

function readUser(req) {
  try {
    return jwt.verify(req.cookies.access_token, env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

export const optionalAuth = (req, res, next) => {
  req.user = readUser(req);
  next();
};

export const requireAdmin = (req, res, next) => {
  req.user = readUser(req);
  if (!req.user) throw new ApiError(401, 'Authentication required');
  if (req.user.role !== 'ADMIN') throw new ApiError(403, 'Forbidden');
  next();
};

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw new ApiError(400, 'Validation failed', errors);
  }
  req.body = result.data;
  next();
};

export const csrfGuard = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!req.get('x-requested-with') || (origin && origin !== new URL(env.FRONTEND_URL).origin)) {
    throw new ApiError(403, 'Request blocked');
  }
  next();
};

export const limiter = (limit, minutes) => rateLimit({
  windowMs: minutes * 60_000,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, try again later' },
});

const DB_ERRORS = {
  23505: [409, 'Record already exists'],
  23503: [409, 'Related record is missing or still in use'],
  23514: [400, 'Value is out of range'],
  '22P02': [400, 'Invalid value or ID'],
};

export const errorHandler = (error, req, res, next) => {
  const [status, message] = DB_ERRORS[error.code]
    ?? [error.status ?? 500, error.status ? error.message : 'Internal server error'];
  if (status === 500) console.error(error);
  res.status(status).json({ success: false, message, errors: error.errors });
};
