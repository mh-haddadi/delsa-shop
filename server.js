require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const db = require('./backend/config/db');
const productRoutes = require('./backend/routes/productRoutes');
const authRoutes = require('./backend/routes/authRoutes');
const customerRoutes = require('./backend/routes/customerRoutes');
const adminPageMiddleware = require('./backend/middleware/adminPageMiddleware');
const categoryRoutes = require('./backend/routes/categoryRoutes');

const app = express();
app.use(cookieParser());
app.use(express.json());

// محافظت از صفحه داشبورد مدیریت
app.get(
  '/dashboard.html',
  adminPageMiddleware,
  (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
  }
);

// ارائه فایل‌های عمومی سایت
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/categories', categoryRoutes);

app.get('/' , (req,res) => {
  res.sendFile(path.join(__dirname, 'public', 'landing.html'))
})

// سلامت سرور
app.get('/api/health', (req, res) => {
  res.json({ ok: true, shop: 'Delsa Shop' });
});

// تست اتصال به mysql
app.get('/api/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 AS result');

    res.json({
      success: true,
      message: 'MySQL connected successfully!',
      data: rows
    });

  } catch (error) {
    console.error('Database connection error:', error);

    res.status(500).json({
      success: false,
      message: 'Database connection failed'
    });
  }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));