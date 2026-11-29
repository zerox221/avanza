/**
 * Avanza Progress Platform - Date & Time Utilities
 * Handles timezone-aware date representations, server-side timestamp formatting,
 * and streak calculations.
 */

/**
 * Returns the calendar date string (YYYY-MM-DD) for a given date in the specified timezone.
 * Defaults to 'UTC' if no timezone is provided or if invalid.
 */
function getDateStringInTimezone(date = new Date(), timezone = 'UTC') {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date); // Output format: YYYY-MM-DD
  } catch (err) {
    // Fallback if timezone string is unparseable
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }
}

/**
 * Formats a Date into a human-readable string like "November 28, 2026"
 */
function formatHumanDate(date = new Date(), timezone = 'UTC') {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    return formatter.format(date);
  } catch (err) {
    const d = new Date(date);
    return d.toDateString();
  }
}

/**
 * Formats a Date into a time string like "08:42 PM"
 */
function formatHumanTime(date = new Date(), timezone = 'UTC') {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return formatter.format(date);
  } catch (err) {
    const d = new Date(date);
    return d.toLocaleTimeString();
  }
}

/**
 * Calculate the day number in the tracking journey.
 * e.g., if tracker started on 2026-11-01 and photo is taken 2026-11-05, returns 5.
 */
function calculateDayNumber(startDateStr, captureDateStr) {
  if (!startDateStr || !captureDateStr) return 1;
  const start = new Date(startDateStr + 'T00:00:00Z');
  const capture = new Date(captureDateStr + 'T00:00:00Z');
  const diffTime = capture.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

/**
 * Calculate current streak, longest streak, and completion rate from a list of captured date strings.
 * capturedDates: Array of unique 'YYYY-MM-DD' strings, sorted ascending.
 * startDateStr: 'YYYY-MM-DD' string of tracker creation.
 * todayStr: 'YYYY-MM-DD' string for today in user timezone.
 */
function calculateStreaksAndConsistency(capturedDates = [], startDateStr, todayStr) {
  if (!capturedDates || capturedDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalPhotos: 0,
      eligibleDays: 1,
      completionRate: 0,
    };
  }

  // Normalize, clean and deduplicate date strings (handling YYYY-MM-DD and ISO strings)
  const cleanedDates = capturedDates
    .filter(Boolean)
    .map((d) => String(d).trim().split('T')[0]);
  const dateSet = new Set(cleanedDates);
  const sortedDates = [...dateSet].sort();

  if (sortedDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalPhotos: 0,
      eligibleDays: 1,
      completionRate: 0,
    };
  }

  // Calculate longest streak across entire history (always at least 1 when photos exist)
  let longestStreak = 1;
  let tempStreak = 1;
  let prevDate = null;

  for (const dStr of sortedDates) {
    const curr = new Date(dStr + 'T00:00:00Z');
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffDays = Math.round((curr - prevDate) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevDate = curr;
  }

  // Calculate current streak counting backwards from today or yesterday
  const todayFmt = todayStr ? String(todayStr).trim().split('T')[0] : new Date().toISOString().split('T')[0];
  let currentStreak = 0;
  let checkDate = new Date(todayFmt + 'T00:00:00Z');
  
  // 1. If today is captured, streak starts from today and counts backwards
  if (dateSet.has(todayFmt)) {
    while (dateSet.has(checkDate.toISOString().split('T')[0])) {
      currentStreak++;
      checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    }
  } else {
    // 2. Check if yesterday was captured (streak still active for today until day ends)
    checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    while (dateSet.has(checkDate.toISOString().split('T')[0])) {
      currentStreak++;
      checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    }
  }

  // 3. DAY 1 GUARANTEE: If a photo exists for today, or if the latest photo was taken today or yesterday,
  // the streak MUST be at least 1!
  if (dateSet.has(todayFmt) && currentStreak === 0) {
    currentStreak = 1;
  }

  if (currentStreak === 0 && sortedDates.length > 0) {
    const latestDateStr = sortedDates[sortedDates.length - 1];
    const latestDate = new Date(latestDateStr + 'T00:00:00Z');
    const todayDate = new Date(todayFmt + 'T00:00:00Z');
    const diffDays = Math.round((todayDate.getTime() - latestDate.getTime()) / (1000 * 60 * 60 * 24));
    // If the latest photo was captured today (diff 0) or yesterday (diff 1), active streak is at least 1!
    if (diffDays <= 1) {
      currentStreak = 1;
    }
  }

  // Calculate eligible tracking days up to today (never count future days)
  let eligibleDays = 1;
  if (startDateStr) {
    const start = new Date(startDateStr + 'T00:00:00Z');
    const today = new Date(todayFmt + 'T00:00:00Z');
    const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    eligibleDays = Math.max(1, diff);
  }

  const totalPhotos = sortedDates.length;
  // Completion % = Days with captured photos / Eligible tracking days * 100
  const completionRate = Math.min(100, Math.round((totalPhotos / eligibleDays) * 100));

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak, totalPhotos > 0 ? 1 : 0),
    totalPhotos,
    eligibleDays,
    completionRate,
  };
}

module.exports = {
  getDateStringInTimezone,
  formatHumanDate,
  formatHumanTime,
  calculateDayNumber,
  calculateStreaksAndConsistency,
};
