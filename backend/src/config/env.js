import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/videoguard',
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiry: process.env.JWT_EXPIRY || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
  uploadPath: join(__dirname, '../../uploads'),
  processedPath: join(__dirname, '../../processed'),
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '500000000'), // 500MB default
  allowedMimeTypes: ['video/mp4', 'video/x-matroska', 'video/quicktime', 'video/x-msvideo', 'video/webm']
};

