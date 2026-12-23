const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const storage = require('./services/storage.service');
const postModel = require('./models/post.model');
const detectImageType = require('./utils/detectImageType');

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const PAGE_SIZE = 20;

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || 0);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Comma-separated list of sites that may call this API from a browser.
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));

const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.CREATE_POST_LIMIT) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many posts. Please try again later.' },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5, fieldSize: 10 * 1024 },
});

app.get('/', (req, res) => {
  res.send('Welcome to the Note Project API!');
});

app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});

app.post('/create-post', createLimiter, upload.single('image'), async (req, res) => {
  const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';
  if (!caption || caption.length > 500) {
    return res.status(400).json({ message: 'Caption is required (at most 500 characters).' });
  }
  if (!req.file) {
    return res.status(400).json({ message: 'An image is required.' });
  }
  // The browser-supplied type can be faked, so look at the file itself.
  const type = detectImageType(req.file.buffer);
  if (!type) {
    return res.status(400).json({ message: 'Only JPEG, PNG, GIF and WebP images are allowed.' });
  }

  const result = await storage.uploadImage(req.file.buffer, type);
  const post = await postModel.create({ image: result.url, caption });
  return res.status(201).json({ message: 'Post created successfully', post });
});

app.get('/posts', async (req, res) => {
  const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 100000);
  // One extra row shows whether there is another page.
  const rows = await postModel.find().sort({ _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1).lean();
  res.status(200).json({
    message: 'Posts retrieved successfully',
    posts: rows.slice(0, PAGE_SIZE),
    page,
    hasMore: rows.length > PAGE_SIZE,
  });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Express recognises an error handler by its four parameters.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      message: tooLarge ? 'The image must be smaller than 4 MB.' : 'Invalid upload.',
    });
  }
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error(`${req.method} ${req.path} failed:`, error);
  return res.status(status).json({ message: status === 500 ? 'Something went wrong.' : 'Invalid request.' });
});

module.exports = app;
