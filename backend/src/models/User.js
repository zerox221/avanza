/**
 * Avanza Progress Platform - User Model
 * Manages user accounts, credentials, preferences (timezone, theme, notifications), and profile data.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { isUsingEmbedded } = require('../config/db');
const { embeddedCollections } = require('../config/embeddedStore');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Do not return password by default
    },
    avatar: {
      type: String,
      default: function () {
        const seed = this.name ? encodeURIComponent(this.name) : 'Felix';
        return `https://api.dicebear.com/11.x/planets/svg?seed=${seed}`;
      },
    },
    bio: {
      type: String,
      default: 'Documenting my daily visual transformation.',
      maxlength: [200, 'Bio cannot exceed 200 characters'],
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
    theme: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark',
    },
    notifications: {
      reminderTime: {
        type: String,
        default: '20:00', // 8:00 PM
      },
      emailReminders: {
        type: Boolean,
        default: true,
      },
      streakReminders: {
        type: Boolean,
        default: true,
      },
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  {
    timestamps: true,
  }
);

// Hash password before saving in Mongoose
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const MongooseUser = mongoose.models.User || mongoose.model('User', userSchema);

// Proxy that routes to Mongoose if MongoDB is active, or EmbeddedCollection if fallback
const UserModel = {
  async findOne(query, selectFields) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.users.findOne(query);
    }
    const q = MongooseUser.findOne(query);
    if (selectFields) q.select(selectFields);
    return await q.lean().exec();
  },

  async findById(id) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.users.findById(id);
    }
    return await MongooseUser.findById(id).lean().exec();
  },

  async create(userData) {
    if (!userData.avatar) {
      const seed = userData.name ? encodeURIComponent(userData.name) : 'Felix';
      userData.avatar = `https://api.dicebear.com/11.x/planets/svg?seed=${seed}`;
    }
    if (isUsingEmbedded()) {
      // Hash password if not already hashed
      if (userData.password && !userData.password.startsWith('$2a$') && !userData.password.startsWith('$2b$')) {
        const salt = await bcrypt.genSalt(10);
        userData.password = await bcrypt.hash(userData.password, salt);
      }
      return await embeddedCollections.users.create(userData);
    }
    const created = await MongooseUser.create(userData);
    return created.toObject ? created.toObject() : created;
  },

  async findByIdAndUpdate(id, update, options = { new: true }) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.users.findByIdAndUpdate(id, update, options);
    }
    return await MongooseUser.findByIdAndUpdate(id, update, { ...options, lean: true }).exec();
  },

  async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  },

  async hashPassword(plainPassword) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(plainPassword, salt);
  },

  async deleteMany(query = {}) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.users.deleteMany(query);
    }
    return await MongooseUser.deleteMany(query).exec();
  },

  async findByIdAndDelete(id) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.users.findByIdAndDelete(id);
    }
    return await MongooseUser.findByIdAndDelete(id).exec();
  },
};

module.exports = UserModel;
