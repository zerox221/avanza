/**
 * Avanza Progress Platform - Dashboard & Analytics Controller
 * Aggregates user progress metrics, streaks, daily capture status,
 * milestone achievements, and recent photo activity.
 */

const TrackerModel = require('../models/Tracker');
const PhotoModel = require('../models/Photo');
const {
  getDateStringInTimezone,
  calculateStreaksAndConsistency,
} = require('../utils/dateUtils');

// @desc    Get comprehensive dashboard overview
// @route   GET /api/dashboard
// @access  Private
exports.getDashboardOverview = async (req, res) => {
  try {
    const userId = req.user._id;
    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const todayStr = getDateStringInTimezone(new Date(), userTimezone);

    // 1. Fetch user's trackers
    const rawTrackers = await TrackerModel.find({ userId });
    const allTrackers = rawTrackers.map((t) => (t.toObject ? t.toObject() : { ...t }));

    const activeTrackers = allTrackers.filter((t) => t.status === 'active');
    const pausedTrackers = allTrackers.filter((t) => t.status === 'paused');
    const archivedTrackers = allTrackers.filter((t) => t.status === 'archived');

    // 2. Fetch all user's photos
    const rawPhotos = await PhotoModel.find({ userId });
    const allPhotos = rawPhotos.map((p) => (p.toObject ? p.toObject() : { ...p }));
    const totalPhotos = allPhotos.length;

    // 3. Today's capture breakdown
    const todayCapturedTrackerIds = new Set(
      allPhotos
        .filter((p) => {
          if (p.captureDateStr === todayStr) return true;
          if (p.capturedAt || p.captureTimestamp) {
            const photoDate = getDateStringInTimezone(new Date(p.capturedAt || p.captureTimestamp), userTimezone);
            return photoDate === todayStr;
          }
          return false;
        })
        .map((p) => (p.trackerId ? p.trackerId.toString() : ''))
    );

    const activeTrackersEnriched = activeTrackers.map((t) => {
      const trackerPhotos = allPhotos.filter((p) => p.trackerId && p.trackerId.toString() === t._id.toString());
      const isCapturedToday = todayCapturedTrackerIds.has(t._id.toString()) || trackerPhotos.some((p) => p.captureDateStr === todayStr);
      const capturedDates = trackerPhotos.map((p) => p.captureDateStr);
      const stats = calculateStreaksAndConsistency(capturedDates, t.startDateStr, todayStr);
      const todayPhoto = isCapturedToday
        ? trackerPhotos.find((p) => p.captureDateStr === todayStr) || trackerPhotos[trackerPhotos.length - 1]
        : null;

      const currentStreak = trackerPhotos.length > 0 ? Math.max(1, stats.currentStreak) : 0;
      const longestStreak = trackerPhotos.length > 0 ? Math.max(stats.longestStreak, currentStreak, 1) : 0;

      return {
        ...t,
        todayCaptured: isCapturedToday,
        todayPhoto: todayPhoto || null,
        totalPhotos: trackerPhotos.length,
        currentStreak,
        longestStreak,
        completionRate: stats.completionRate,
      };
    });

    const todayCapturedCount = activeTrackers.filter((t) =>
      todayCapturedTrackerIds.has(t._id.toString())
    ).length;
    const todayRemainingCount = Math.max(0, activeTrackers.length - todayCapturedCount);

    // 4. Streaks across active trackers
    let maxCurrentStreak = 0;
    let maxLongestStreak = 0;
    activeTrackersEnriched.forEach((t) => {
      if (t.currentStreak > maxCurrentStreak) maxCurrentStreak = t.currentStreak;
      if (t.longestStreak > maxLongestStreak) maxLongestStreak = t.longestStreak;
    });

    // 5. Recent progress feed (last 10 captured photos across all trackers)
    const sortedPhotos = [...allPhotos].sort(
      (a, b) => new Date(b.captureTimestamp).getTime() - new Date(a.captureTimestamp).getTime()
    );

    const trackerMap = new Map();
    allTrackers.forEach((t) => trackerMap.set(t._id.toString(), t));

    const recentPhotos = sortedPhotos.slice(0, 8).map((p) => {
      const tracker = trackerMap.get(p.trackerId ? p.trackerId.toString() : '');
      return {
        ...p,
        trackerName: tracker ? tracker.name : 'Unknown Journey',
        trackerCategory: tracker ? tracker.category : 'General',
        trackerCoverColor: tracker ? tracker.coverColor : '#2547E8',
      };
    });

    // 6. Milestone achievements evaluation
    const milestones = [
      {
        id: 'first_proof',
        title: 'First Proof Captured',
        description: 'Captured your very first visible day of progress.',
        icon: 'Sparkles',
        unlocked: totalPhotos >= 1,
        progress: Math.min(1, totalPhotos) * 100,
        unlockedAt: totalPhotos >= 1 ? 'Unlocked' : '0/1 photo',
      },
      {
        id: 'streak_3',
        title: 'Ignition Streak',
        description: 'Maintained 3 consecutive days of daily visual capture.',
        icon: 'Flame',
        unlocked: maxLongestStreak >= 3,
        progress: Math.min(100, Math.round((maxLongestStreak / 3) * 100)),
        unlockedAt: maxLongestStreak >= 3 ? 'Unlocked' : `${maxLongestStreak}/3 days`,
      },
      {
        id: 'streak_7',
        title: 'Weekly Champion',
        description: 'Completed 7 consecutive days of transformation evidence.',
        icon: 'Flame',
        unlocked: maxLongestStreak >= 7,
        progress: Math.min(100, Math.round((maxLongestStreak / 7) * 100)),
        unlockedAt: maxLongestStreak >= 7 ? 'Unlocked' : `${maxLongestStreak}/7 days`,
      },
      {
        id: 'streak_30',
        title: '30-Day Transformation',
        description: 'Achieved a full month of continuous daily visual proof.',
        icon: 'Trophy',
        unlocked: maxLongestStreak >= 30,
        progress: Math.min(100, Math.round((maxLongestStreak / 30) * 100)),
        unlockedAt: maxLongestStreak >= 30 ? 'Unlocked' : `${maxLongestStreak}/30 days`,
      },
      {
        id: 'hundred_photos',
        title: 'Centurion of Proof',
        description: 'Captured 100 total photographs across all journeys.',
        icon: 'Camera',
        unlocked: totalPhotos >= 100,
        progress: Math.min(100, Math.round((totalPhotos / 100) * 100)),
        unlockedAt: totalPhotos >= 100 ? 'Unlocked' : `${totalPhotos}/100 photos`,
      },
    ];

    // 7. Overall consistency rate
    const totalEligibleDays = activeTrackersEnriched.reduce(
      (sum, t) => sum + (t.eligibleDays || 1),
      0
    );
    const overallConsistency =
      totalEligibleDays > 0 ? Math.min(100, Math.round((totalPhotos / totalEligibleDays) * 100)) : 0;

    res.status(200).json({
      success: true,
      data: {
        user: req.user,
        todayStr,
        counts: {
          totalTrackers: allTrackers.length,
          activeTrackers: activeTrackers.length,
          pausedTrackers: pausedTrackers.length,
          archivedTrackers: archivedTrackers.length,
          totalPhotos,
          todayCapturedCount,
          todayRemainingCount,
        },
        streaks: {
          currentStreak: maxCurrentStreak,
          longestStreak: maxLongestStreak,
        },
        consistencyRate: overallConsistency,
        activeTrackers: activeTrackersEnriched,
        recentPhotos,
        milestones,
      },
    });
  } catch (err) {
    console.error('Dashboard overview error:', err);
    res.status(500).json({ success: false, message: 'Failed to load dashboard overview.' });
  }
};

// @desc    Get detailed user analytics
// @route   GET /api/analytics
// @access  Private
exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';

    const trackers = await TrackerModel.find({ userId });
    const photos = await PhotoModel.find({ userId });

    // Category breakdown
    const categoryStats = {};
    trackers.forEach((t) => {
      if (!categoryStats[t.category]) {
        categoryStats[t.category] = { category: t.category, trackers: 0, photos: 0 };
      }
      categoryStats[t.category].trackers++;
    });

    photos.forEach((p) => {
      const tracker = trackers.find((t) => p.trackerId && t._id.toString() === p.trackerId.toString());
      if (tracker && categoryStats[tracker.category]) {
        categoryStats[tracker.category].photos++;
      }
    });

    // 14-day activity trend
    const trendDays = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = getDateStringInTimezone(d, userTimezone);
      const count = photos.filter((p) => p.captureDateStr === dStr).length;
      trendDays.push({
        dateStr: dStr,
        label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
        count,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        totalPhotos: photos.length,
        totalTrackers: trackers.length,
        categories: Object.values(categoryStats),
        trendDays,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load analytics.' });
  }
};

// @desc    Get chronological photo activity journal with search and filters
// @route   GET /api/activity
// @access  Private
exports.getActivityFeed = async (req, res) => {
  try {
    const userId = req.user._id;
    const { search, trackerId, range } = req.query;

    const rawTrackers = await TrackerModel.find({ userId });
    const trackers = rawTrackers.map((t) => (t.toObject ? t.toObject() : { ...t }));
    const trackerMap = new Map(trackers.map((t) => [t._id.toString(), t]));

    const rawPhotos = await PhotoModel.find({ userId });
    let photos = rawPhotos.map((p) => (p.toObject ? p.toObject() : { ...p }));

    // Enrich with tracker details
    photos = photos.map((p) => {
      const tracker = trackerMap.get(p.trackerId?.toString());
      return {
        ...p,
        trackerName: tracker ? (tracker.name || tracker.title) : 'Untracked Journey',
        trackerCategory: tracker?.category || 'Personal Growth',
        trackerColor: tracker?.coverColor || '#2547E8',
      };
    });

    // Filter by tracker
    if (trackerId && trackerId !== 'all') {
      photos = photos.filter((p) => p.trackerId?.toString() === trackerId);
    }

    // Filter by range (today, 7days, all)
    const userTimezone = req.headers['x-timezone'] || req.user.timezone || 'UTC';
    const todayStr = getDateStringInTimezone(new Date(), userTimezone);

    if (range === 'today') {
      photos = photos.filter((p) => p.captureDateStr === todayStr);
    } else if (range === '7days') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoStr = getDateStringInTimezone(sevenDaysAgo, userTimezone);
      photos = photos.filter((p) => p.captureDateStr >= sevenDaysAgoStr);
    }

    // Filter by search query (note or tracker name)
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      photos = photos.filter(
        (p) =>
          (p.note && p.note.toLowerCase().includes(q)) ||
          (p.trackerName && p.trackerName.toLowerCase().includes(q))
      );
    }

    // Sort descending by date & time
    photos.sort((a, b) => new Date(b.captureTimestamp || b.createdAt) - new Date(a.captureTimestamp || a.createdAt));

    res.status(200).json({
      success: true,
      count: photos.length,
      data: photos,
      trackers: trackers.map((t) => ({ _id: t._id, name: t.name || t.title, category: t.category })),
    });
  } catch (err) {
    console.error('Error in getActivityFeed:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve activity feed.' });
  }
};
