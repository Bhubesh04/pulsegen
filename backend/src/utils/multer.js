import multer from 'multer';
import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Define upload directory
const uploadDir = join(__dirname, '../../uploads');

// Ensure uploads directory exists
const ensureUploadsDir = async () => {
  try {
    await fs.mkdir(uploadDir, { recursive: true });
    console.log('Uploads directory ready:', uploadDir);
  } catch (error) {
    console.error('Error creating uploads directory:', error);
  }
};
ensureUploadsDir();

// Allowed video MIME types
const allowedMimeTypes = [
  'video/mp4',
  'video/x-matroska', // MKV
  'video/quicktime', // MOV
  'video/x-msvideo', // AVI
  'video/webm'
];

// Multer disk storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log('[MULTER] Destination:', uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-random-originalname
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1E9);
    const originalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_'); // Sanitize filename
    const uniqueFilename = `${timestamp}-${random}-${originalName}`;
    console.log('[MULTER] Generated filename:', uniqueFilename);
    cb(null, uniqueFilename);
  }
});

// File filter - only allow video files
const fileFilter = (req, file, cb) => {
  console.log('[MULTER] File filter - MIME type:', file.mimetype);
  if (allowedMimeTypes.includes(file.mimetype)) {
    console.log('[MULTER] File accepted');
    cb(null, true);
  } else {
    console.log('[MULTER] File rejected - invalid MIME type');
    const error = new Error(`Invalid file type. Only video files are allowed (mp4, mkv, mov, avi, webm). Received: ${file.mimetype}`);
    error.status = 400;
    cb(error, false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
    fieldSize: 10 * 1024 * 1024 // 10MB for other fields
  }
});

export default upload;

