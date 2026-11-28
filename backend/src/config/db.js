/**
 * Avanza Progress Platform - Database Connection Manager
 * Connects to MongoDB via Mongoose. If MongoDB is offline or unavailable,
 * seamlessly enables an embedded JSON document engine for local resilience.
 */

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

let isConnected = false;
let useEmbeddedStore = false;

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/avanza';

async function connectDB() {
  if (process.env.FORCE_EMBEDDED_DB === 'true') {
    console.log('ℹ️ Avanza DB: Running in embedded document storage mode.');
    useEmbeddedStore = true;
    return;
  }

  try {
    // Attempt Mongoose connection with 1500ms server selection timeout
    mongoose.set('strictQuery', false);
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 1500,
      bufferCommands: false,
    });
    isConnected = true;
    useEmbeddedStore = false;
    console.log(`✅ Avanza MongoDB connected successfully: ${mongoose.connection.host}`);
  } catch (err) {
    console.warn(`⚠️ Avanza MongoDB connection attempt to "${MONGODB_URI}" failed: ${err.message}`);
    console.log('🔄 Avanza DB: Switching automatically to high-performance local embedded JSON document engine.');
    useEmbeddedStore = true;
  }
}

function isUsingEmbedded() {
  return useEmbeddedStore || mongoose.connection.readyState !== 1;
}

module.exports = {
  connectDB,
  isUsingEmbedded,
};
