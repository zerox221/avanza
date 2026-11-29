/**
 * Avanza Progress Platform - Auth Middleware
 * Validates JWT tokens provided via HTTP-only cookies or Authorization Bearer header.
 */

const jwt = require('jsonwebtoken');
const UserModel = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'avanza_production_secret_key_2026_proofly';

async function protect(req, res, next) {
  let token;

  // 1. Check HTTP-only cookies first
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // 2. Fallback to Authorization Header
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Please log in to access this resource.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    // Attach user to request (clean plain object with no password)
    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;
    if (req.headers['x-timezone']) {
      userObj.timezone = req.headers['x-timezone'];
    }
    req.user = userObj;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
}

module.exports = {
  protect,
};
