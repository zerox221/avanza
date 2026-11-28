require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function cleanAll() {
  console.log('🧹 Clearing all user data, trackers, and photos...');

  // 1. Clear embedded JSON DB
  const dbFile = path.join(__dirname, '../../data/avanza-db.json');
  if (fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, JSON.stringify({ users: [], trackers: [], photos: [] }, null, 2), 'utf8');
    console.log('✅ Cleared embedded avanza-db.json');
  }

  // 2. Clear uploaded photos on local disk
  const uploadsDir = path.join(__dirname, '../../uploads/photos');
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir);
    for (const file of files) {
      if (file !== '.gitkeep') {
        fs.unlinkSync(path.join(uploadsDir, file));
        console.log(`🗑️ Removed local photo file: ${file}`);
      }
    }
    console.log('✅ Local photo uploads directory cleaned');
  }

  // 3. Connect to MongoDB Atlas (if configured) and clear collections
  const uri = process.env.MONGODB_URI;
  if (uri && !uri.includes('localhost')) {
    try {
      console.log('Connecting to MongoDB Atlas to purge collections...');
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      const collections = await mongoose.connection.db.collections();
      for (const col of collections) {
        await col.deleteMany({});
        console.log(`✅ Emptied MongoDB Atlas collection: ${col.collectionName}`);
      }
      await mongoose.disconnect();
      console.log('✅ MongoDB Atlas purged and disconnected');
    } catch (err) {
      console.warn('⚠️ Could not connect to external MongoDB Atlas (or network blocked):', err.message);
    }
  }

  console.log('🎉 ALL USER DATA EMPTIED SUCCESSFULLY!');
}

cleanAll();
