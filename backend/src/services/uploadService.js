const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const mimeToExt = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

const uploadBuffer = async (file, folder = 'ecogift') => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided');
  }

  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      );
      stream.end(file.buffer);
    });
  }

  ensureUploadsDir();
  const ext = mimeToExt[file.mimetype] || '.png';
  const filename = `${folder.replace(/[^a-z0-9_-]/gi, '_')}-${Date.now()}-${crypto
    .randomBytes(6)
    .toString('hex')}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(fullPath, file.buffer);
  return `/uploads/${filename}`;
};

module.exports = {
  uploadBuffer,
  UPLOADS_DIR,
};
