/**
 * Avanza Visual Progress Tracking SaaS - Cloudinary Integration
 * Handles image uploads to Cloudinary when configured,
 * with zero-downtime automatic fallback to local disk storage.
 */

const cloudinary = require('cloudinary').v2;

// Check if Cloudinary is configured via environment variables
function isCloudinaryConfigured() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  return Boolean(
    cloudName &&
    apiKey &&
    apiSecret &&
    cloudName !== 'your_cloud_name_here' &&
    apiKey !== 'your_api_key_here' &&
    apiSecret !== 'your_api_secret_here'
  );
}

// Initialize Cloudinary if credentials exist
if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  console.log('☁️ Cloudinary image storage configured and active.');
} else {
  console.log('📁 Cloudinary credentials not set or using placeholders. Using local disk storage.');
}

/**
 * Upload an image buffer or base64 string to Cloudinary
 * @param {string} base64Data - Base64 encoded image string (or data URL)
 * @param {string} publicId - Custom identifier for the asset
 * @returns {Promise<{ secure_url: string, public_id: string }>}
 */
async function uploadToCloudinary(base64Data, publicId) {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.');
  }

  // Ensure config is fresh in case env variables were reloaded
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      base64Data,
      {
        folder: 'avanza_photos',
        public_id: publicId,
        overwrite: true,
        resource_type: 'image',
        transformation: [
          { quality: 'auto:good' },
          { fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );
  });
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary,
};
