const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, enabled } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

const LOCAL_DIR = path.resolve(__dirname, '../../uploads');
const PUBLIC_PREFIX = '/uploads';

function streamToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(new ApiError(502, 'Image upload failed'));
      return resolve({ url: result.secure_url, publicId: result.public_id });
    });
    stream.end(buffer);
  });
}

/**
 * Upload an image buffer. Uses Cloudinary when configured, otherwise writes to
 * local disk (development fallback). Never stores binary data in MongoDB.
 */
async function uploadImage(file, { folder = 'meoda17/general', resourceType = 'image' } = {}) {
  if (!file || !file.buffer) throw ApiError.badRequest('No image file provided');

  if (enabled) {
    return streamToCloudinary(file.buffer, {
      folder,
      resource_type: resourceType,
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    });
  }

  const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(ext) ? ext : '.png';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const targetDir = path.join(LOCAL_DIR, folder.replace(/^meoda17\//, ''));

  await fs.promises.mkdir(targetDir, { recursive: true });
  await fs.promises.writeFile(path.join(targetDir, filename), file.buffer);

  const relative = `${folder.replace(/^meoda17\//, '')}/${filename}`.replace(/\\/g, '/');
  return { url: `${PUBLIC_PREFIX}/${relative}`, publicId: `local:${relative}` };
}

async function deleteImage(publicId) {
  if (!publicId) return;
  if (publicId.startsWith('local:')) {
    const relative = publicId.slice('local:'.length);
    const target = path.join(LOCAL_DIR, relative);
    try {
      await fs.promises.unlink(target);
    } catch {
      /* file already gone */
    }
    return;
  }
  if (enabled) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch {
      /* best effort */
    }
  }
}

module.exports = { uploadImage, deleteImage, LOCAL_DIR };
