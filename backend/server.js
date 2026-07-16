// Entry point for the e-commerce backend server.
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

// ---------------------------- Middleware ----------------------------
app.use(cors());
app.use(express.json()); // parse incoming JSON request bodies

// ---------------------------- Database ----------------------------
connectDB();

// ---------------------------- API Routes ----------------------------
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Simple health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running.' });
});

// ---------------------------- Serve Frontend ----------------------------
const frontendPath = path.join(__dirname, '..', 'frontend');
console.log('Looking for frontend at:', frontendPath);
console.log('Frontend folder exists:', require('fs').existsSync(frontendPath));
app.use(express.static(frontendPath));

// Fallback: any non-API route serves index.html (useful for direct page loads)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// ---------------------------- Error handling ----------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

// ---------------------------- Start Server ----------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});