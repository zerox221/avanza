/**
 * Avanza Progress Platform - Tracker & Photo Capture Routes
 */

const express = require('express');
const router = express.Router();
const {
  getTrackers,
  getTrackerById,
  createTracker,
  updateTracker,
  updateTrackerStatus,
  deleteTracker,
} = require('../controllers/trackerController');
const {
  capturePhoto,
  getTrackerPhotos,
  getMonthlyHeatmap,
  getComparison,
  updatePhotoNote,
  getTodayStatus,
} = require('../controllers/photoController');
const { protect } = require('../middleware/auth');

// All tracker operations require authentication
router.use(protect);

// Tracker collection & CRUD
router.route('/').get(getTrackers).post(createTracker);

router.route('/:id').get(getTrackerById).put(updateTracker).delete(deleteTracker);

router.patch('/:id/status', updateTrackerStatus);

// Live Camera Photo Capture & Today's Status
router.route('/:id/photos').get(getTrackerPhotos).post(capturePhoto);

router.get('/:id/today-status', getTodayStatus);

// Monthly Photo Heatmap
router.get('/:id/photos/heatmap', getMonthlyHeatmap);

// Before-and-After Comparison
router.get('/:id/photos/comparison', getComparison);

// Update Photo Note
router.put('/:id/photos/:photoId/note', updatePhotoNote);

module.exports = router;
