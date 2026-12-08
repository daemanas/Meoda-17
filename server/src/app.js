const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const env = require('./config/env');
const routes = require('./routes');
const ApiError = require('./utils/ApiError');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

const repoRoot = path.resolve(__dirname, '../..');
const uploadsDir = path.join(repoRoot, 'server', 'uploads');
const gamesDir = path.join(repoRoot, 'games');
const clientDist = path.join(repoRoot, 'client', 'dist');

app.set('trust proxy', 1);

const cspDirectives = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
  imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
  connectSrc: ["'self'", 'ws:', 'wss:'],
  frameSrc: ["'self'"],
  frameAncestors: ["'self'"],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'"],
};

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: env.isProd ? { directives: cspDirectives } : false,
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, 'Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

if (!env.isProd) app.use(morgan('dev'));

app.use(
  '/uploads',
  express.static(uploadsDir, { maxAge: env.isProd ? '7d' : 0, fallthrough: true })
);
app.use(
  '/games',
  express.static(gamesDir, { extensions: ['html'], maxAge: 0, fallthrough: true })
);

app.get('/api/health', (_req, res) =>
  res.json({ success: true, message: 'MEODA-17 API is running', data: { uptime: process.uptime() } })
);
app.use('/api', routes);

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/games') ||
      req.path.startsWith('/socket.io')
    ) {
      return next();
    }
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
