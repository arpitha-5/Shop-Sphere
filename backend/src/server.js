import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { connectDB, getDbStatus } from './config/db.js';
import { validateRuntimeConfig } from './config/runtimeConfig.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';
import apiRoutes from './routes/apiRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;
const clientOrigins =
  process.env.NODE_ENV === 'production'
    ? process.env.CLIENT_URL
    : [
        ...new Set([
          process.env.CLIENT_URL || 'http://localhost:5173',
          'http://localhost:5173',
          'http://127.0.0.1:5173',
        ]),
      ];

if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: clientOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' },
});

app.use('/api/auth/login', authRateLimit);
app.use('/api/auth/register', authRateLimit);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Arpitha Store API',
    database: getDbStatus() ? 'mongodb' : 'in-memory-fallback',
  });
});

app.use('/api', apiRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

async function start() {
  validateRuntimeConfig();
  await connectDB();
  await seedDatabaseIfEmpty();
  app.listen(PORT, () => {
    console.log(`Arpitha Store API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('API startup failed:', err);
  process.exitCode = 1;
});
