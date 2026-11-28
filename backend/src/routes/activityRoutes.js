/**
 * Avanza Progress Platform - Activity Routes
 * Mounts at /api/activity
 */

const express = require('express');
const router = express.Router();
const { getActivityFeed } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/activity
router.get('/', getActivityFeed);

module.exports = router;
