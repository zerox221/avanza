/**
 * Avanza Visual Progress Tracking SaaS - Clean Initial Seeder
 * Ensures clean user account exists without any dummy trackers or fake photos.
 */

const UserModel = require('../models/User');

async function seedInitialData() {
  try {
    const existingUser = await UserModel.findOne({ email: 'alex@avanza.app' });
    if (existingUser) {
      console.log('ℹ️ Demo account verified (no dummy trackers/photos seeded).');
      return;
    }

    // Create fresh user account with zero dummy data
    await UserModel.create({
      name: 'Alex Mercer',
      email: 'alex@avanza.app',
      password: 'avanza2026',
      bio: 'Documenting my daily visual transformation. Dedicated to 1 photo every day.',
      timezone: 'UTC',
      theme: 'dark',
    });

    console.log('✅ Clean account initialized: alex@avanza.app / avanza2026 (0 trackers, 0 dummy photos).');
  } catch (err) {
    console.error('Error in seedInitialData:', err);
  }
}

module.exports = {
  seedInitialData,
};
