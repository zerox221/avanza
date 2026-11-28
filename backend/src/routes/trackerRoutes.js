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
  deletePhoto,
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

// Monthly Photo Heatmap (supports both /:id/heatmap and /:id/photos/heatmap)
router.get('/:id/photos/heatmap', getMonthlyHeatmap);
router.get('/:id/heatmap', getMonthlyHeatmap);

// Before-and-After Comparison (supports both /:id/comparison and /:id/photos/comparison)
router.get('/:id/photos/comparison', getComparison);
router.get('/:id/comparison', getComparison);

// Update Photo Note & Delete Photo
router.put('/:id/photos/:photoId/note', updatePhotoNote);
router.delete('/:id/photos/:photoId', deletePhoto);

module.exports = router;
