/**
 * Avanza Progress Platform - Photo Model
 * Represents a strictly verified, daily live-camera captured photograph.
 * Includes server-generated timestamp, day number, and database-level unique constraint
 * for (trackerId + captureDateStr).
 */

const mongoose = require('mongoose');
const { isUsingEmbedded } = require('../config/db');
const { embeddedCollections } = require('../config/embeddedStore');

const photoSchema = new mongoose.Schema(
  {
    trackerId: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL or path is required'],
    },
    imageDataUrl: {
      type: String,
      default: '',
    },
    publicId: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      enum: ['camera', 'gallery'],
      default: 'camera', // 'camera' = Verified capture, 'gallery' = Gallery upload
    },
    capturedAt: {
      type: Date,
      default: Date.now,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    captureTimestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    captureDateStr: {
      type: String, // 'YYYY-MM-DD' in user's timezone
      required: true,
      index: true,
    },
    captureTimeStr: {
      type: String, // e.g. "08:42 PM"
      required: true,
    },
    dayNumber: {
      type: Number,
      required: true,
    },
    note: {
      type: String,
      default: '',
      maxlength: [500, 'Note cannot exceed 500 characters'],
    },
    watermarkApplied: {
      type: Boolean,
      default: true,
    },
    metadata: {
      cameraFacing: {
        type: String,
        default: 'environment', // environment or user
      },
      userAgent: {
        type: String,
        default: '',
      },
      fileSize: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

// STRICT DATABASE-LEVEL UNIQUE CONSTRAINT: One photo per tracker per calendar day
photoSchema.index({ trackerId: 1, captureDateStr: 1 }, { unique: true });

const MongoosePhoto = mongoose.models.Photo || mongoose.model('Photo', photoSchema);

function normalizePhotoQuery(query = {}) {
  if (!query || typeof query !== 'object') return query;
  const normalized = { ...query };

  if (normalized.trackerId !== undefined && normalized.trackerId !== null) {
    const raw = normalized.trackerId;
    if (typeof raw === 'string' || (raw && raw._bsontype === 'ObjectID') || raw instanceof mongoose.Types.ObjectId) {
      const strVal = raw.toString();
      const objVal = mongoose.Types.ObjectId.isValid(strVal) ? new mongoose.Types.ObjectId(strVal) : null;
      normalized.trackerId = { $in: objVal ? [strVal, objVal] : [strVal] };
    }
  }

  if (normalized.userId !== undefined && normalized.userId !== null) {
    const raw = normalized.userId;
    if (typeof raw === 'string' || (raw && raw._bsontype === 'ObjectID') || raw instanceof mongoose.Types.ObjectId) {
      const strVal = raw.toString();
      const objVal = mongoose.Types.ObjectId.isValid(strVal) ? new mongoose.Types.ObjectId(strVal) : null;
      normalized.userId = { $in: objVal ? [strVal, objVal] : [strVal] };
    }
  }

  return normalized;
}

const PhotoModel = {
  async find(query = {}) {
    const normalized = normalizePhotoQuery(query);
    if (isUsingEmbedded()) {
      const photos = await embeddedCollections.photos.find(query);
      return photos.sort({ captureDateStr: 1 });
    }
    return await MongoosePhoto.find(normalized).sort({ captureDateStr: 1 }).lean().exec();
  },

  async findOne(query = {}) {
    const normalized = normalizePhotoQuery(query);
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.findOne(query);
    }
    return await MongoosePhoto.findOne(normalized).lean().exec();
  },

  async findById(id) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.findById(id);
    }
    return await MongoosePhoto.findById(id).lean().exec();
  },

  async create(data) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.create(data);
    }
    const created = await MongoosePhoto.create(data);
    return created.toObject ? created.toObject() : created;
  },

  async findByIdAndUpdate(id, update, options = { new: true }) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.findByIdAndUpdate(id, update, options);
    }
    return await MongoosePhoto.findByIdAndUpdate(id, update, { ...options, lean: true }).exec();
  },

  async findByIdAndDelete(id) {
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.findByIdAndDelete(id);
    }
    return await MongoosePhoto.findByIdAndDelete(id).lean().exec();
  },

  async deleteMany(query = {}) {
    const normalized = normalizePhotoQuery(query);
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.deleteMany(query);
    }
    return await MongoosePhoto.deleteMany(normalized).exec();
  },

  async countDocuments(query = {}) {
    const normalized = normalizePhotoQuery(query);
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.countDocuments(query);
    }
    return await MongoosePhoto.countDocuments(normalized).exec();
  },

  async distinct(field, query = {}) {
    const normalized = normalizePhotoQuery(query);
    if (isUsingEmbedded()) {
      return await embeddedCollections.photos.distinct(field, query);
    }
    return await MongoosePhoto.distinct(field, normalized).exec();
  },
};

module.exports = PhotoModel;
