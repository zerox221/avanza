/**
 * Avanza Progress Platform - Tracker Model
 * Represents a user's dedicated visual tracking journey.
 */

const mongoose = require('mongoose');
const { isUsingEmbedded } = require('../config/db');
const { embeddedCollections } = require('../config/embeddedStore');

const trackerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.Mixed, // Supports both ObjectId and string ID
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a tracker name'],
      trim: true,
      maxlength: [80, 'Tracker name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    category: {
      type: String,
      required: true,
      default: 'Personal growth',
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekdays', 'custom'],
      default: 'daily',
    },
    weekdays: {
      type: [Number], // 0-6
      default: [0, 1, 2, 3, 4, 5, 6],
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'archived'],
      default: 'active',
      index: true,
    },
    paused: {
      type: Boolean,
      default: false,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    startDateStr: {
      type: String, // 'YYYY-MM-DD'
      required: true,
    },
    targetDays: {
      type: Number,
      default: null, // null = open-ended / ongoing
    },
    coverImage: {
      type: String,
      default: '',
    },
    coverIcon: {
      type: String,
      default: 'Camera',
    },
    coverColor: {
      type: String,
      default: '#2547E8', // Electric Blue default
    },
    reminderTime: {
      type: String,
      default: '20:00',
    },
  },
  {
    timestamps: true,
  }
);

trackerSchema.index({ userId: 1, status: 1 });

const MongooseTracker = mongoose.models.Tracker || mongoose.model('Tracker', trackerSchema);

const TrackerModel = {
  async find(query = {}) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.find(query);
    }
    return await MongooseTracker.find(query).sort({ createdAt: -1 }).lean().exec();
  },

  async findOne(query = {}) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.findOne(query);
    }
    return await MongooseTracker.findOne(query).lean().exec();
  },

  async findById(id) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.findById(id);
    }
    return await MongooseTracker.findById(id).lean().exec();
  },

  async create(data) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.create(data);
    }
    const created = await MongooseTracker.create(data);
    return created.toObject ? created.toObject() : created;
  },

  async findByIdAndUpdate(id, update, options = { new: true }) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.findByIdAndUpdate(id, update, options);
    }
    return await MongooseTracker.findByIdAndUpdate(id, update, { ...options, lean: true }).exec();
  },

  async findByIdAndDelete(id) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.findByIdAndDelete(id);
    }
    return await MongooseTracker.findByIdAndDelete(id).lean().exec();
  },

  async deleteMany(query = {}) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.deleteMany(query);
    }
    return await MongooseTracker.deleteMany(query).exec();
  },

  async countDocuments(query = {}) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.trackers.countDocuments(query);
    }
    return await MongooseTracker.countDocuments(query).exec();
  },
};

module.exports = TrackerModel;
