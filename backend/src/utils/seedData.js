/**
 * Avanza Visual Progress Tracking SaaS - Demo Data Seeder
 * Populates realistic initial journeys (Amla Hair Growth, Body Transformation, Plant Growth)
 * with authentic daily photos, heatmap dates, and streak statistics.
 */

const fs = require('fs');
const path = require('path');
const UserModel = require('../models/User');
const TrackerModel = require('../models/Tracker');
const PhotoModel = require('../models/Photo');
const { getDateStringInTimezone, formatHumanTime } = require('./dateUtils');

const UPLOADS_DIR = path.join(__dirname, '../../uploads/photos');

// Helper to generate a styled SVG demo progress photo
function createDemoPhotoSvg(title, dayNumber, dateStr, color1, color2) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}" />
        <stop offset="100%" stop-color="${color2}" />
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="#101114" />
    <rect width="100%" height="100%" fill="url(#grad)" opacity="0.35" />
    <rect width="100%" height="100%" fill="url(#grid)" />
    
    <!-- Outer framing circle -->
    <circle cx="400" cy="380" r="260" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="8 8" />
    <circle cx="400" cy="380" r="240" fill="#16181D" stroke="${color1}" stroke-width="3" />
    
    <!-- Central Icon / Symbol -->
    <circle cx="400" cy="340" r="80" fill="${color1}" fill-opacity="0.2" stroke="${color1}" stroke-width="2" />
    <text x="400" y="360" font-family="'Space Grotesk', sans-serif" font-size="70" font-weight="bold" fill="#EEF0F2" text-anchor="middle">DAY ${dayNumber}</text>
    
    <text x="400" y="440" font-family="'Space Grotesk', sans-serif" font-size="28" font-weight="bold" fill="#EEF0F2" text-anchor="middle">${title}</text>
    <text x="400" y="480" font-family="'Manrope', sans-serif" font-size="20" fill="#C6F04A" text-anchor="middle">Recorded Live Proof • ${dateStr}</text>

    <!-- Watermark Badge -->
    <rect x="50" y="720" width="700" height="40" rx="10" fill="#101114" fill-opacity="0.9" stroke="#23262D" />
    <text x="70" y="746" font-family="'Space Grotesk', sans-serif" font-size="16" font-weight="bold" fill="#EEF0F2">AVANZA PROOF</text>
    <text x="730" y="746" font-family="'Manrope', sans-serif" font-size="14" fill="#8E99A8" text-anchor="end">Verified Server Timestamp • ${dateStr}</text>
  </svg>`;
}

async function seedInitialData() {
  try {
    // Check if user already exists
    const existingUser = await UserModel.findOne({ email: 'alex@avanza.app' });
    if (existingUser) {
      console.log('ℹ️ Demo account already exists.');
      return;
    }

    console.log('🌱 Seeding demo account and visual progress journeys...');

    // 1. Create Demo User
    const user = await UserModel.create({
      name: 'Alex Mercer',
      email: 'alex@avanza.app',
      password: 'avanza2026',
      bio: 'Documenting my daily visual transformation. Dedicated to 1 photo every day.',
      timezone: 'UTC',
      theme: 'dark',
    });

    const now = new Date();
    const todayStr = getDateStringInTimezone(now, 'UTC');

    // Helper to calculate past date string
    const getPastDateStr = (daysAgo) => {
      const d = new Date(now);
      d.setUTCDate(d.getUTCDate() - daysAgo);
      return getDateStringInTimezone(d, 'UTC');
    };

    // 2. Journey 1: "Amla Hair Growth Journey" (12 consecutive days streak!)
    const amlaStartDateStr = getPastDateStr(12);
    const amlaTracker = await TrackerModel.create({
      userId: user._id,
      name: 'Amla Hair Growth Journey',
      description: 'Daily visual documentation of scalp hair density, follicle thickness, and natural Amla oil treatment.',
      category: 'Skin & Hair',
      status: 'active',
      startDate: new Date(amlaStartDateStr + 'T00:00:00Z'),
      startDateStr: amlaStartDateStr,
      targetDays: 90,
      coverColor: '#2547E8', // Electric Blue
      reminderTime: '20:30',
    });

    // Seed 12 days of consecutive photographs up to yesterday
    for (let day = 1; day <= 12; day++) {
      const daysAgo = 13 - day;
      const dateStr = getPastDateStr(daysAgo);
      const filename = `demo_amla_day${day}.svg`;
      const filePath = path.join(UPLOADS_DIR, filename);

      const svgContent = createDemoPhotoSvg(
        'Amla Hair Growth Journey',
        day,
        dateStr,
        '#2547E8',
        '#5F31C4'
      );
      fs.writeFileSync(filePath, svgContent, 'utf8');

      const notes = [
        'Initial baseline: Starting daily pure amla infusion massage.',
        'Scalp feels cleaner, less dryness observed.',
        'Day 3: Regular morning application routine locked in.',
        'Noticed subtle improvement in root texture.',
        'Day 5: Scalp hydration significantly improved.',
        'Week 1 complete! Fine hairs appearing around temple borders.',
        'Texture is distinctly softer and noticeably denser.',
        'Day 8: Clean visual proof of consistency.',
        'Temple border density is filling in gradually.',
        'Day 10 milestone! Double digit streak achieved.',
        'Hairline definition noticeably darker and thicker.',
        'Day 12: Visible transformation underway. Ready for today!',
      ];

      await PhotoModel.create({
        trackerId: amlaTracker._id,
        userId: user._id,
        imageUrl: `/uploads/photos/${filename}`,
        captureTimestamp: new Date(dateStr + 'T15:00:00Z'),
        captureDateStr: dateStr,
        captureTimeStr: '08:30 PM',
        dayNumber: day,
        note: notes[day - 1] || 'Daily proof recorded.',
        watermarkApplied: true,
      });
    }

    // 3. Journey 2: "90-Day Body Transformation" (Active journey with photos)
    const fitnessStartDateStr = getPastDateStr(25);
    const fitnessTracker = await TrackerModel.create({
      userId: user._id,
      name: '90-Day Body Transformation',
      description: 'Consistent morning physique capture tracking fat loss, core definition, and posture improvement.',
      category: 'Fitness & Body',
      status: 'active',
      startDate: new Date(fitnessStartDateStr + 'T00:00:00Z'),
      startDateStr: fitnessStartDateStr,
      targetDays: 90,
      coverColor: '#C6F04A', // Acid Lime
      reminderTime: '07:30',
    });

    // Seed photos for fitness
    const fitnessDays = [1, 5, 10, 15, 20, 24];
    for (const day of fitnessDays) {
      const daysAgo = 25 - day;
      const dateStr = getPastDateStr(daysAgo);
      const filename = `demo_fitness_day${day}.svg`;
      const filePath = path.join(UPLOADS_DIR, filename);

      const svgContent = createDemoPhotoSvg(
        '90-Day Body Transformation',
        day,
        dateStr,
        '#C6F04A',
        '#2547E8'
      );
      fs.writeFileSync(filePath, svgContent, 'utf8');

      await PhotoModel.create({
        trackerId: fitnessTracker._id,
        userId: user._id,
        imageUrl: `/uploads/photos/${filename}`,
        captureTimestamp: new Date(dateStr + 'T07:30:00Z'),
        captureDateStr: dateStr,
        captureTimeStr: '07:30 AM',
        dayNumber: day,
        note: `Day ${day} check-in: Bodyweight stable, waist measurement tightening.`,
        watermarkApplied: true,
      });
    }

    // 4. Journey 3: "Bonsai Tree Growth" (Plant & Botany)
    const plantStartDateStr = getPastDateStr(18);
    const plantTracker = await TrackerModel.create({
      userId: user._id,
      name: 'Bonsai Tree Growth',
      description: 'Daily visual log of branch development, seasonal foliage density, and new leaf buds.',
      category: 'Plant & Botany',
      status: 'active',
      startDate: new Date(plantStartDateStr + 'T00:00:00Z'),
      startDateStr: plantStartDateStr,
      targetDays: 180,
      coverColor: '#5F31C4', // Deep Violet
      reminderTime: '10:00',
    });

    const plantDays = [1, 4, 8, 12, 16];
    for (const day of plantDays) {
      const daysAgo = 18 - day;
      const dateStr = getPastDateStr(daysAgo);
      const filename = `demo_plant_day${day}.svg`;
      const filePath = path.join(UPLOADS_DIR, filename);

      const svgContent = createDemoPhotoSvg(
        'Bonsai Tree Growth',
        day,
        dateStr,
        '#5F31C4',
        '#C6F04A'
      );
      fs.writeFileSync(filePath, svgContent, 'utf8');

      await PhotoModel.create({
        trackerId: plantTracker._id,
        userId: user._id,
        imageUrl: `/uploads/photos/${filename}`,
        captureTimestamp: new Date(dateStr + 'T10:00:00Z'),
        captureDateStr: dateStr,
        captureTimeStr: '10:00 AM',
        dayNumber: day,
        note: `Day ${day}: New tender green shoots emerging along the primary stem.`,
        watermarkApplied: true,
      });
    }

    console.log('✅ Demo data seeded successfully! Demo account: alex@avanza.app / avanza2026');
  } catch (err) {
    console.error('Error during data seeding:', err);
  }
}

module.exports = {
  seedInitialData,
};
