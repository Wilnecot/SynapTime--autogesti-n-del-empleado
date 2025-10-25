import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { router as healthRouter } from '../web/health.route';
import { router as authRouter } from '../web/auth.route';
import { errorHandler } from './error-handler';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*' }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());
app.use(morgan('combined'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 }));

app.use('/health', healthRouter);
app.use('/auth', authRouter);

app.use(errorHandler);

export default app;
