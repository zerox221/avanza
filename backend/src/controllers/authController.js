/**
 * Avanza Progress Platform - Auth Controller
 * Handles user registration, login, logout, profile updates, and password management.
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const UserModel = require('../models/User');
const TrackerModel = require('../models/Tracker');
const PhotoModel = require('../models/Photo');
const { deleteFromCloudinary } = require('../config/cloudinary');

const JWT_SECRET = process.env.JWT_SECRET || 'avanza_production_secret_key_2026_proofly';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';

// Helper to sign JWT and set HTTP-only cookie
function sendTokenResponse(user, statusCode, res) {
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  const userId = userObj._id || user._id;

  const token = jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  };

  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      token,
      user: userObj,
    });
}

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, timezone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingUser = await UserModel.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const cleanName = name.trim();
    const planetAvatar = `https://api.dicebear.com/11.x/planets/svg?seed=${encodeURIComponent(cleanName)}`;

    const user = await UserModel.create({
      name: cleanName,
      email: email.toLowerCase().trim(),
      password,
      timezone: timezone || 'UTC',
      avatar: planetAvatar,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Server error during registration.',
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    const user = await UserModel.findOne({ email: email.toLowerCase().trim() }, '+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await UserModel.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error during login.',
    });
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
exports.logout = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;

    res.status(200).json({
      success: true,
      user: userObj,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile.',
    });
  }
};

// @desc    Update user profile & preferences
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, timezone, theme, notifications, avatar } = req.body;

    const updateFields = {};
    if (name) {
      updateFields.name = name.trim();
      if (!avatar && !req.user.avatar) {
        updateFields.avatar = `https://api.dicebear.com/11.x/planets/svg?seed=${encodeURIComponent(name.trim())}`;
      }
    }
    if (bio !== undefined) updateFields.bio = bio;
    if (timezone) updateFields.timezone = timezone;
    if (theme && ['dark', 'light'].includes(theme)) updateFields.theme = theme;
    if (notifications) updateFields.notifications = notifications;
    if (avatar !== undefined) updateFields.avatar = avatar;

    const updatedUser = await UserModel.findByIdAndUpdate(req.user._id, updateFields, {
      new: true,
    });

    const userObj = updatedUser.toObject ? updatedUser.toObject() : { ...updatedUser };
    delete userObj.password;

    res.status(200).json({
      success: true,
      user: userObj,
      message: 'Profile updated successfully.',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
    });
  }
};

// @desc    Change password for authenticated user
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both your current password and a new password.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    // Retrieve user including password hash
    const user = await UserModel.findById(req.user._id, '+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Compare with current password
    const isMatch = await UserModel.comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    // Hash new password and save
    const hashedPassword = await UserModel.hashPassword(newPassword);
    await UserModel.findByIdAndUpdate(user._id, { password: hashedPassword });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully! You can now use your new password.',
    });
  } catch (err) {
    console.error('Error in changePassword:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update password. Please try again.',
    });
  }
};

// @desc    Forgot Password (generates temporary reset token)
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email address.' });
    }

    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, reset instructions have been generated.',
      });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await UserModel.findByIdAndUpdate(user._id, {
      resetPasswordToken: resetToken,
      resetPasswordExpire,
    });

    res.status(200).json({
      success: true,
      message: 'Reset instructions have been generated.',
      resetToken,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error processing password reset.' });
  }
};

// @desc    Reset Password using token
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid token and new password (min 6 chars).',
      });
    }

    const user = await UserModel.findOne({ resetPasswordToken: token });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    const hashedPassword = await UserModel.hashPassword(newPassword);
    await UserModel.findByIdAndUpdate(user._id, {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpire: null,
    });

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};

// @desc    Permanently delete account, all trackers, photos and Cloudinary media
// @route   DELETE /api/auth/account
// @access  Private
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Delete all user photos from Cloudinary and disk
    const photos = await PhotoModel.find({ userId });
    for (const p of photos) {
      if (p.publicId || (p.imageUrl && p.imageUrl.includes('res.cloudinary.com'))) {
        await deleteFromCloudinary(p.publicId || p.imageUrl);
      }
      if (p.imageUrl && p.imageUrl.startsWith('/uploads/photos/')) {
        const diskPath = path.join(__dirname, '../../uploads/photos', path.basename(p.imageUrl));
        if (fs.existsSync(diskPath)) {
          try { fs.unlinkSync(diskPath); } catch (e) {}
        }
      }
    }

    // 2. Remove all photos from database
    await PhotoModel.deleteMany({ userId });

    // 3. Remove all trackers from database
    await TrackerModel.deleteMany({ userId });

    // 4. Remove user document
    await UserModel.findByIdAndDelete(userId);

    // 5. Clear auth cookie
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 5 * 1000),
      httpOnly: true,
    });

    res.status(200).json({
      success: true,
      message: 'Your account and all progress data have been permanently deleted.',
    });
  } catch (err) {
    console.error('Account deletion error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account. Please try again.',
    });
  }
};
