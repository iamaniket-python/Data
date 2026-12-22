import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { router } from './routes/index.js';
import { uploadRouter } from './routes/upload.routes.js';
import { csrfGuard, errorHandler, limiter } from './middleware/index.js';
import { ApiError } from './utils/http.js';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: new URL(env.FRONTEND_URL).origin, credentials: true }));
app.use(compression());
if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api', limiter(300, 15), csrfGuard);
app.use('/api/v1/uploads', uploadRouter);
app.use('/api/v1', router);
app.use(() => { throw new ApiError(404, 'Route not found'); });
app.use(errorHandler);
