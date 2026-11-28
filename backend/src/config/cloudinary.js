/**
 * Avanza Visual Progress Tracking SaaS - Cloudinary Integration
 * Handles image uploads to Cloudinary when configured,
 * with zero-downtime automatic fallback to local disk & resilient database storage.
 */

const path = require('path');
// Ensure environment variables are loaded
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const cloudinary = require('cloudinary').v2;

// Check if Cloudinary is configured via environment variables
function isCloudinaryConfigured() {
  if (process.env.CLOUDINARY_URL) return true;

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

function configureCloudinary() {
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({
      cloudinary_url: process.env.CLOUDINARY_URL,
      secure: true,
    });
  } else if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
}

// Initial configuration
if (isCloudinaryConfigured()) {
  configureCloudinary();
  console.log('☁️ Cloudinary image storage configured.');
} else {
  console.log('📁 Cloudinary credentials not set or using placeholders. Using local disk & database storage.');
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

  // Ensure fresh config
  configureCloudinary();

  // Ensure base64 string has proper Data URI header
  let formattedData = base64Data;
  if (!formattedData.startsWith('data:')) {
    formattedData = `data:image/png;base64,${formattedData}`;
  }

  // If an upload preset is configured, use unsigned_upload directly to bypass any API Key permission restrictions
  if (process.env.CLOUDINARY_UPLOAD_PRESET) {
    try {
      const unsignedRes = await cloudinary.uploader.unsigned_upload(
        formattedData,
        process.env.CLOUDINARY_UPLOAD_PRESET,
        {
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          folder: 'avanza_photos',
        }
      );
      return unsignedRes;
    } catch (presetErr) {
      console.warn('⚠️ Preset upload warning, attempting signed upload fallback:', presetErr.message);
    }
  }

  const uploadOptions = {
    folder: 'avanza_photos',
    public_id: publicId,
    overwrite: true,
    resource_type: 'image',
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
    ],
  };

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(formattedData, uploadOptions, async (error, result) => {
      if (error) {
        console.error('❌ Cloudinary Upload API Error:', {
          message: error.message,
          http_code: error.http_code,
          name: error.name,
        });
        return reject(error);
      }
      resolve(result);
    });
  });
}

/**
 * Delete an asset from Cloudinary using publicId or full secure_url
 * @param {string} publicIdOrUrl
 * @returns {Promise<boolean>}
 */
async function deleteFromCloudinary(publicIdOrUrl) {
  if (!isCloudinaryConfigured() || !publicIdOrUrl) return false;
  configureCloudinary();

  let publicId = publicIdOrUrl;
  if (publicId.includes('res.cloudinary.com')) {
    const match = publicId.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
    publicId = match ? match[1] : null;
  }

  if (!publicId) return false;

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    console.log(`🗑️ Cloudinary asset deleted: ${publicId}`, result);
    return true;
  } catch (err) {
    console.warn(`Failed to delete Cloudinary asset "${publicId}":`, err.message);
    return false;
  }
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary,
  deleteFromCloudinary,
};
