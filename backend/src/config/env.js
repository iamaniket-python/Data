import 'dotenv/config';
import { z } from 'zod';

const result = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(5000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  FRONTEND_URL: z.url().default('http://localhost:5173'),
}).safeParse(process.env);

if (!result.success) {
  console.error('Invalid environment:', z.prettifyError(result.error));
  process.exit(1);
}
export const env = result.data;
