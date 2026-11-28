/**
 * Avanza Visual Progress Tracking SaaS - Backend Server
 * Architecture: Node.js, Express, MongoDB (Mongoose), JWT, HTTP-only Cookies
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const dns = require("dns");
require('dotenv').config();

const { connectDB } = require('./config/db');
const { seedInitialData } = require('./utils/seedData');
const authRoutes = require('./routes/authRoutes');
const trackerRoutes = require('./routes/trackerRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const activityRoutes = require('./routes/activityRoutes');

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const app = express();
const PORT = process.env.PORT || 5050;

// Connect to Database and seed initial demo data
connectDB().then(() => {
  seedInitialData();
});

// Robust CORS configuration supporting both localhost, 127.0.0.1, and custom domains with credentials
app.use(
  cors({
    origin: function (origin, callback) {
      // In development & local network, reflect origin for credentials support
      callback(null, origin || true);
    },
    credentials: true,
  })
);

// Body parsers: allow 50mb payload for high-resolution camera photographs
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Serve static photo uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    app: 'Avanza Visual Progress Tracker',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/trackers', trackerRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analytics', dashboardRoutes);
app.use('/api/activity', activityRoutes);

// Serve compiled frontend files if available (MERN production mode)
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  // SPA fallback for React Router navigation
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.originalUrl.startsWith('/api') && !req.originalUrl.startsWith('/uploads')) {
      const indexFile = path.join(frontendDistPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
    }
    next();
  });
}

// 404 Handler for unmatched API routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Start Server if run directly
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Avanza Server running on http://localhost:${PORT}`);
    console.log(`📸 Daily Photo Uploads directory: ${path.join(__dirname, '../uploads/photos')}`);
  });
}

module.exports = app;
