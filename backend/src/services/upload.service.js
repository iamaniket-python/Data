import { extname } from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { ApiError } from '../utils/http.js';

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

const startsWith = (buffer, bytes) => buffer.subarray(0, bytes.length).equals(Buffer.from(bytes));

// Extension, MIME type and the file's first bytes must all agree.
const TYPES = [
  { ext: ['.jpg', '.jpeg'], mime: 'image/jpeg', test: (b) => startsWith(b, [0xff, 0xd8, 0xff]) },
  { ext: ['.png'], mime: 'image/png', test: (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47]) },
  {
    ext: ['.webp'], mime: 'image/webp',
    test: (b) => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP',
  },
  { ext: ['.pdf'], mime: 'application/pdf', test: (b) => b.toString('ascii', 0, 5) === '%PDF-' },
];

export function checkFile(file, kind) {
  if (!file) throw new ApiError(400, 'Choose a file in the "file" field');
  const type = TYPES.find((t) => t.mime === file.mimetype);
  const isPdf = type?.mime === 'application/pdf';
  const valid = type
    && type.ext.includes(extname(file.originalname).toLowerCase())
    && type.test(file.buffer)
    && isPdf === (kind === 'pdf');
  if (!valid) {
    throw new ApiError(400, kind === 'pdf' ? 'Only PDF files are allowed' : 'Only JPG, PNG or WEBP images are allowed');
  }
  if (!isPdf && file.size > 2 * 1024 * 1024) throw new ApiError(413, 'Image must be 2 MB or smaller');
}

export function upload(buffer, options) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new ApiError(503, 'File uploads are not configured');
  }
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(options, (error, result) =>
        (error ? reject(new ApiError(502, 'Upload failed')) : resolve(result)))
      .end(buffer);
  });
}

// A failed cleanup should not fail the request.
export async function destroy(publicId, resourceType) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.error('Cloudinary cleanup failed:', error.message);
  }
}
