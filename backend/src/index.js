const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const dashboardRoutes = require('./routes/dashboardRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const stockLogRoutes = require('./routes/stockLogRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: err.message,
    });
  }
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stock-logs', stockLogRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: `Yo'nalish topilmadi: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: "Yuborilgan JSON formati noto'g'ri",
    });
  }

  console.error('Server xatosi:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Ichki server xatosi yuz berdi',
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} manzilida ishlamoqda`);
  });
}

module.exports = app;
