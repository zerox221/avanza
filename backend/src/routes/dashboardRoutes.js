/**
 * Avanza Progress Platform - Dashboard & Analytics Routes
 */

const express = require('express');
const router = express.Router();
const { getDashboardOverview, getAnalytics, getActivityFeed } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getDashboardOverview);
router.get('/stats', getDashboardOverview);
router.get('/overview', getDashboardOverview);
router.get('/feed', getDashboardOverview);
router.get('/analytics', getAnalytics);
router.get('/activity', getActivityFeed);

module.exports = router;
