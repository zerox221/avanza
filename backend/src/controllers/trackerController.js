/**
 * Avanza Progress Platform - Tracker Controller
 * Handles CRUD operations for visual trackers, streak calculations,
 * and today's capture status.
 */

const TrackerModel = require('../models/Tracker');
const PhotoModel = require('../models/Photo');
const { deleteFromCloudinary } = require('../config/cloudinary');
const {
  getDateStringInTimezone,
  calculateStreaksAndConsistency,
} = require('../utils/dateUtils');

// @desc    Get all trackers for logged in user with live streak & today capture status
// @route   GET /api/trackers
// @access  Private
exports.getTrackers = async (req, res) => {
  try {
    const userId = req.user._id;
    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const todayStr = getDateStringInTimezone(new Date(), userTimezone);

    const trackers = await TrackerModel.find({ userId });

    // Enrich each tracker with streak, today status, and photo counts
    const enriched = await Promise.all(
      trackers.map(async (tracker) => {
        const trackerObj = tracker.toObject ? tracker.toObject() : { ...tracker };
        const photos = await PhotoModel.find({ trackerId: trackerObj._id });
        const capturedDates = photos.map((p) => p.captureDateStr);
        const todayCapturedPhoto = photos.find((p) => {
          if (p.captureDateStr === todayStr) return true;
          if (p.capturedAt || p.captureTimestamp) {
            const photoDate = getDateStringInTimezone(new Date(p.capturedAt || p.captureTimestamp), userTimezone);
            return photoDate === todayStr;
          }
          return false;
        });

        const stats = calculateStreaksAndConsistency(
          capturedDates,
          trackerObj.startDateStr,
          todayStr
        );

        const isTodayCaptured = !!todayCapturedPhoto;
        const currentStreak = photos.length > 0 ? Math.max(1, stats.currentStreak) : 0;
        const longestStreak = photos.length > 0 ? Math.max(stats.longestStreak, currentStreak, 1) : 0;

        // Get latest photo if any
        const latestPhoto = photos.length > 0 ? photos[photos.length - 1] : null;

        return {
          ...trackerObj,
          todayCaptured: isTodayCaptured,
          todayPhoto: todayCapturedPhoto || null,
          totalPhotos: photos.length,
          currentStreak,
          longestStreak,
          completionRate: stats.completionRate,
          eligibleDays: stats.eligibleDays,
          latestPhoto,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (err) {
    console.error('Error in getTrackers:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve trackers.',
    });
  }
};

// @desc    Get single tracker with full analytics & details
// @route   GET /api/trackers/:id
// @access  Private
exports.getTrackerById = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);

    if (!tracker) {
      return res.status(404).json({
        success: false,
        message: 'Tracker not found.',
      });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this tracker.',
      });
    }

    const trackerObj = tracker.toObject ? tracker.toObject() : { ...tracker };
    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const todayStr = getDateStringInTimezone(new Date(), userTimezone);

    const photos = await PhotoModel.find({ trackerId: trackerObj._id });
    const capturedDates = photos.map((p) => p.captureDateStr);
    const todayCapturedPhoto = photos.find((p) => {
      if (p.captureDateStr === todayStr) return true;
      if (p.capturedAt || p.captureTimestamp) {
        const photoDate = getDateStringInTimezone(new Date(p.capturedAt || p.captureTimestamp), userTimezone);
        return photoDate === todayStr;
      }
      return false;
    });

    const stats = calculateStreaksAndConsistency(
      capturedDates,
      trackerObj.startDateStr,
      todayStr
    );

    const isTodayCaptured = !!todayCapturedPhoto;
    const currentStreak = photos.length > 0 ? Math.max(1, stats.currentStreak) : 0;
    const longestStreak = photos.length > 0 ? Math.max(stats.longestStreak, currentStreak, 1) : 0;

    res.status(200).json({
      success: true,
      data: {
        ...trackerObj,
        todayCaptured: isTodayCaptured,
        todayPhoto: todayCapturedPhoto || null,
        totalPhotos: photos.length,
        currentStreak,
        longestStreak,
        completionRate: stats.completionRate,
        eligibleDays: stats.eligibleDays,
      },
    });
  } catch (err) {
    console.error('Error in getTrackerById:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tracker.',
    });
  }
};

// @desc    Create a new tracker
// @route   POST /api/trackers
// @access  Private
exports.createTracker = async (req, res) => {
  try {
    const {
      name,
      title,
      description,
      category,
      coverImage,
      targetDays,
      coverIcon,
      coverColor,
      reminderTime,
    } = req.body;

    const trackerName = (name || title || '').trim();

    if (!trackerName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a tracker name.',
      });
    }

    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const now = new Date();
    const startDateStr = getDateStringInTimezone(now, userTimezone);

    const tracker = await TrackerModel.create({
      userId: req.user._id,
      name: trackerName,
      title: trackerName,
      description: (description || '').trim(),
      category: category || 'Personal Growth',
      coverImage: coverImage || '',
      status: 'active',
      startDate: now,
      startDateStr,
      targetDays: targetDays ? parseInt(targetDays, 10) : null,
      coverIcon: coverIcon || 'Camera',
      coverColor: coverColor || '#2547E8',
      reminderTime: reminderTime || '20:00',
    });

    const trackerObj = tracker.toObject ? tracker.toObject() : { ...tracker };

    res.status(201).json({
      success: true,
      data: trackerObj,
      message: 'Tracker created successfully. Start capturing your daily proof!',
    });
  } catch (err) {
    console.error('Error creating tracker:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to create tracker.',
    });
  }
};

// @desc    Update tracker details
// @route   PUT /api/trackers/:id
// @access  Private
exports.updateTracker = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);

    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const {
      name,
      description,
      category,
      coverImage,
      targetDays,
      coverIcon,
      coverColor,
      reminderTime,
    } = req.body;

    const updateFields = {};
    if (name) updateFields.name = name.trim();
    if (description !== undefined) updateFields.description = description.trim();
    if (category) updateFields.category = category;
    if (coverImage !== undefined) updateFields.coverImage = coverImage;
    if (targetDays !== undefined) {
      updateFields.targetDays = targetDays ? parseInt(targetDays, 10) : null;
    }
    if (coverIcon) updateFields.coverIcon = coverIcon;
    if (coverColor) updateFields.coverColor = coverColor;
    if (reminderTime) updateFields.reminderTime = reminderTime;

    const updated = await TrackerModel.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
    });

    const updatedObj = updated.toObject ? updated.toObject() : { ...updated };

    res.status(200).json({
      success: true,
      data: updatedObj,
      message: 'Tracker updated successfully.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update tracker.' });
  }
};

// @desc    Update tracker status (pause, resume, archive)
// @route   PATCH /api/trackers/:id/status
// @access  Private
exports.updateTrackerStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'paused', 'archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active, paused, or archived.',
      });
    }

    const tracker = await TrackerModel.findById(req.params.id);
    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const updated = await TrackerModel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    const updatedObj = updated.toObject ? updated.toObject() : { ...updated };

    res.status(200).json({
      success: true,
      data: updatedObj,
      message: `Tracker status updated to ${status}.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update status.' });
  }
};

// @desc    Delete tracker and all associated photos
// @route   DELETE /api/trackers/:id
// @access  Private
exports.deleteTracker = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);
    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Delete all photo assets from Cloudinary and disk
    const trackerPhotos = await PhotoModel.find({ trackerId: req.params.id });
    for (const p of trackerPhotos) {
      if (p.publicId || (p.imageUrl && p.imageUrl.includes('res.cloudinary.com'))) {
        await deleteFromCloudinary(p.publicId || p.imageUrl);
      }
    }

    // Delete all photos for this tracker
    await PhotoModel.deleteMany({ trackerId: req.params.id });

    // Delete tracker
    await TrackerModel.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Tracker and its photo history deleted permanently.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete tracker.' });
  }
};
