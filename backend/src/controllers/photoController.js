/**
 * Avanza Progress Platform - Photo Controller
 * Core engine handling live-camera captured photo submissions,
 * server timestamp enforcement, 1-photo-per-day database restrictions,
 * monthly heatmap data, and before-after comparisons.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const TrackerModel = require('../models/Tracker');
const PhotoModel = require('../models/Photo');
const {
  getDateStringInTimezone,
  formatHumanDate,
  formatHumanTime,
  calculateDayNumber,
} = require('../utils/dateUtils');
const {
  isCloudinaryConfigured,
  uploadToCloudinary,
  deleteFromCloudinary,
  cloudinary,
} = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '../../uploads/photos');

// Ensure upload directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// @desc    Live Camera Capture: Submit today's photograph
// @route   POST /api/trackers/:id/photos
// @access  Private
exports.capturePhoto = async (req, res) => {
  try {
    const trackerId = req.params.id;
    const userId = req.user._id;
    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';

    // 1. Verify tracker exists and belongs to user
    const tracker = await TrackerModel.findById(trackerId);
    if (!tracker) {
      return res.status(404).json({
        success: false,
        message: 'Tracker not found.',
      });
    }

    if (tracker.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You do not own this tracker.',
      });
    }

    // 2. Verify tracker is active (not paused or archived)
    const trackerStatus = tracker.status || 'active';
    if (trackerStatus !== 'active') {
      return res.status(400).json({
        success: false,
        message: `Cannot capture photo. Tracker is currently ${trackerStatus}. Please resume it first.`,
      });
    }

    // 3. Strict Server-Side Date & Time Generation
    const serverTimestamp = new Date();
    const captureDateStr = getDateStringInTimezone(serverTimestamp, userTimezone); // YYYY-MM-DD
    const captureTimeStr = formatHumanTime(serverTimestamp, userTimezone); // e.g., "08:42 PM"
    const formattedDate = formatHumanDate(serverTimestamp, userTimezone); // e.g., "November 28, 2026"

    // 4. STRICT DAILY RESTRICTION: Check if photo already exists for today
    const existingPhotoToday = await PhotoModel.findOne({
      trackerId,
      captureDateStr,
    });

    if (existingPhotoToday) {
      return res.status(409).json({
        success: false,
        alreadyCaptured: true,
        message: "Today's progress has already been captured for this tracker. Your next capture is available tomorrow.",
        existingPhoto: existingPhotoToday,
      });
    }

    // 5. Validate image data payload (Live Camera base64 stream)
    const { imageBase64, note, metadata } = req.body;
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid capture payload. Live camera capture data is required.',
      });
    }

    // Extract base64 mime and buffer
    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let imageBuffer;
    let extension = 'jpg';

    if (matches && matches.length === 3) {
      const mime = matches[1];
      if (mime.includes('png')) extension = 'png';
      else if (mime.includes('webp')) extension = 'webp';
      imageBuffer = Buffer.from(matches[2], 'base64');
    } else {
      // Direct raw base64 without prefix
      imageBuffer = Buffer.from(imageBase64, 'base64');
    }

    if (imageBuffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Empty camera frame received. Please retake the photo.',
      });
    }

    // 6. Write image to Cloudinary (or fallback to local disk storage)
    let imageUrl = null;
    let localFilePath = null;
    let cloudinaryPublicId = '';

    if (isCloudinaryConfigured()) {
      try {
        const publicId = `avanza_${trackerId}_${captureDateStr}_${crypto.randomBytes(4).toString('hex')}`;
        const cloudResult = await uploadToCloudinary(imageBase64, publicId);
        imageUrl = cloudResult.secure_url;
        cloudinaryPublicId = cloudResult.public_id || publicId;
      } catch (cloudErr) {
        console.warn('⚠️ Cloudinary upload failed (HTTP ' + (cloudErr.http_code || 'error') + ': ' + cloudErr.message + '), falling back to local & database storage.');
      }
    }

    // Local disk & database fallback
    if (!imageUrl) {
      const filename = `avanza_${trackerId}_${captureDateStr}_${crypto.randomBytes(6).toString('hex')}.${extension}`;
      localFilePath = path.join(UPLOADS_DIR, filename);
      fs.writeFileSync(localFilePath, imageBuffer);
      imageUrl = `/uploads/photos/${filename}`;
    }

    // 7. Calculate Day Number in tracking journey
    const dayNumber = calculateDayNumber(tracker.startDateStr, captureDateStr);

    // 8. Create photo record in database with strict unique constraint
    let savedPhoto;
    try {
      savedPhoto = await PhotoModel.create({
        trackerId,
        userId,
        imageUrl,
        publicId: cloudinaryPublicId,
        imageDataUrl: imageUrl.startsWith('http') ? '' : imageBase64,
        source: req.body.source === 'gallery' ? 'gallery' : 'camera',
        capturedAt: req.body.capturedAt ? new Date(req.body.capturedAt) : serverTimestamp,
        uploadedAt: serverTimestamp,
        captureTimestamp: serverTimestamp,
        captureDateStr,
        captureTimeStr,
        dayNumber,
        note: (note || '').trim(),
        watermarkApplied: true,
        metadata: {
          cameraFacing: metadata?.cameraFacing || 'environment',
          userAgent: req.headers['user-agent'] || '',
          fileSize: imageBuffer.length,
        },
      });
    } catch (dbErr) {
      // Catch unique index violation (E11000)
      if (dbErr.code === 11000) {
        // Remove uploaded file if duplicate collision occurred
        if (localFilePath && fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
        return res.status(409).json({
          success: false,
          alreadyCaptured: true,
          message: "Today's progress has already been captured for this tracker. Next capture available tomorrow.",
        });
      }
      throw dbErr;
    }

    const photoObj = savedPhoto.toObject ? savedPhoto.toObject() : { ...savedPhoto };

    res.status(201).json({
      success: true,
      message: 'Today’s progress captured successfully! ✓',
      data: {
        ...photoObj,
        formattedDate,
        dayNumber,
      },
    });
  } catch (err) {
    console.error('Error in capturePhoto:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to save camera capture.',
    });
  }
};

// @desc    Get all photos for a tracker (Timeline view)
// @route   GET /api/trackers/:id/photos
// @access  Private
exports.getTrackerPhotos = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);
    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const photos = await PhotoModel.find({ trackerId: req.params.id });
    
    // Sort chronological: oldest to newest for journey timeline
    const sorted = [...photos].sort((a, b) => a.captureDateStr.localeCompare(b.captureDateStr));

    res.status(200).json({
      success: true,
      count: sorted.length,
      data: sorted,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve photos.' });
  }
};

// @desc    Get monthly heatmap calendar data
// @route   GET /api/trackers/:id/photos/heatmap?year=2026&month=11
// @access  Private
exports.getMonthlyHeatmap = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);
    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const todayStr = getDateStringInTimezone(new Date(), userTimezone);

    const now = new Date();
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const month = parseInt(req.query.month, 10) || (now.getMonth() + 1); // 1-12

    // Get all photos for this tracker
    const photos = await PhotoModel.find({ trackerId: req.params.id });
    const photoMap = new Map();
    photos.forEach((p) => {
      photoMap.set(p.captureDateStr, p);
    });

    // Calculate days in the selected month
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    // First day of month day-of-week (0=Sun, 1=Mon, ..., 6=Sat)
    const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

    const days = [];
    let capturedInMonth = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const photo = photoMap.get(dayStr);
      const isToday = dayStr === todayStr;
      const isFuture = dayStr > todayStr;
      const isPastOrToday = dayStr <= todayStr;

      if (photo) {
        capturedInMonth++;
        days.push({
          day: d,
          dateStr: dayStr,
          status: 'captured', // Blue highlight
          isToday,
          isFuture,
          photo: {
            _id: photo._id,
            imageUrl: photo.imageUrl,
            captureDateStr: photo.captureDateStr,
            captureTimeStr: photo.captureTimeStr,
            dayNumber: photo.dayNumber,
            note: photo.note,
          },
        });
      } else {
        days.push({
          day: d,
          dateStr: dayStr,
          status: 'empty', // Grey date
          isToday,
          isFuture,
          photo: null,
          message: 'No photo captured on this day',
        });
      }
    }

    res.status(200).json({
      success: true,
      year,
      month,
      firstDayOfWeek,
      daysInMonth,
      capturedCount: capturedInMonth,
      totalPhotos: photos.length,
      todayStr,
      days,
    });
  } catch (err) {
    console.error('Heatmap error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate heatmap.' });
  }
};

// @desc    Before and After comparison photos
// @route   GET /api/trackers/:id/photos/comparison?beforeId=...&afterId=...
// @access  Private
exports.getComparison = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);
    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    if (tracker.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const photos = await PhotoModel.find({ trackerId: req.params.id });
    if (photos.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No captured photos available for comparison yet. Capture your first photo!',
      });
    }

    const sorted = [...photos].sort((a, b) => a.captureDateStr.localeCompare(b.captureDateStr));

    let beforePhoto = null;
    let afterPhoto = null;

    if (req.query.beforeId && req.query.afterId) {
      beforePhoto = sorted.find((p) => p._id.toString() === req.query.beforeId);
      afterPhoto = sorted.find((p) => p._id.toString() === req.query.afterId);
    }

    // Default: earliest captured photo (Day 1 / Day N) & latest captured photo
    if (!beforePhoto) beforePhoto = sorted[0];
    if (!afterPhoto) afterPhoto = sorted[sorted.length - 1];

    // Calculate days between
    const d1 = new Date(beforePhoto.captureDateStr + 'T00:00:00Z');
    const d2 = new Date(afterPhoto.captureDateStr + 'T00:00:00Z');
    const daysBetween = Math.abs(Math.round((d2 - d1) / (1000 * 60 * 60 * 24)));

    res.status(200).json({
      success: true,
      trackerName: tracker.name,
      beforePhoto,
      afterPhoto,
      daysBetween,
      allPhotos: sorted.map((p) => ({
        _id: p._id,
        imageUrl: p.imageUrl,
        captureDateStr: p.captureDateStr,
        captureTimeStr: p.captureTimeStr,
        dayNumber: p.dayNumber,
        note: p.note,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve comparison data.' });
  }
};

// @desc    Update photo personal note only (image & timestamp cannot be changed)
// @route   PUT /api/trackers/:id/photos/:photoId/note
// @access  Private
exports.updatePhotoNote = async (req, res) => {
  try {
    const { note } = req.body;
    const photo = await PhotoModel.findById(req.params.photoId);

    if (!photo) {
      return res.status(404).json({ success: false, message: 'Photo not found.' });
    }

    if (photo.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const updated = await PhotoModel.findByIdAndUpdate(
      req.params.photoId,
      { note: (note || '').trim() },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: updated,
      message: 'Personal note updated successfully.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update note.' });
  }
};

// @desc    Check today's capture status for a tracker
// @route   GET /api/trackers/:id/today-status
// @access  Private
exports.getTodayStatus = async (req, res) => {
  try {
    const tracker = await TrackerModel.findById(req.params.id);
    if (!tracker) {
      return res.status(404).json({ success: false, message: 'Tracker not found.' });
    }

    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const todayStr = getDateStringInTimezone(new Date(), userTimezone);

    const todayPhoto = await PhotoModel.findOne({
      trackerId: req.params.id,
      captureDateStr: todayStr,
    });

    res.status(200).json({
      success: true,
      todayStr,
      todayCaptured: !!todayPhoto,
      todayPhoto: todayPhoto || null,
      message: todayPhoto
        ? "Today's Progress Captured ✓"
        : 'Eligible for today’s capture',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve today status.' });
  }
};

// @desc    Delete a photo entry
// @route   DELETE /api/trackers/:id/photos/:photoId
// @access  Private
exports.deletePhoto = async (req, res) => {
  try {
    const { id: trackerId, photoId } = req.params;
    const photo = await PhotoModel.findById(photoId);

    if (!photo) {
      return res.status(404).json({ success: false, message: 'Photo not found.' });
    }

    if (photo.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    // Delete Cloudinary asset if hosted on Cloudinary
    if (photo.publicId || (photo.imageUrl && photo.imageUrl.includes('res.cloudinary.com'))) {
      await deleteFromCloudinary(photo.publicId || photo.imageUrl);
    }
    // Delete local disk file if exists
    else if (photo.imageUrl && photo.imageUrl.startsWith('/uploads/photos/')) {
      const diskPath = path.join(UPLOADS_DIR, path.basename(photo.imageUrl));
      if (fs.existsSync(diskPath)) {
        try { fs.unlinkSync(diskPath); } catch (e) {}
      }
    }

    await PhotoModel.findByIdAndDelete(photoId);

    res.status(200).json({
      success: true,
      message: 'Photo entry deleted successfully.',
    });
  } catch (err) {
    console.error('Error deleting photo:', err);
    res.status(500).json({ success: false, message: 'Failed to delete photo entry.' });
  }
};
