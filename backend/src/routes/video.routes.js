import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import upload from '../utils/multer.js';
import { uploadVideo, getVideos, getVideoById, deleteVideo } from '../controllers/video.controller.js';
import { streamVideo } from '../controllers/stream.controller.js';
import { promises as fs } from 'fs';
import { config } from '../config/env.js';

// Ensure processed directory exists
const ensureProcessedDir = async () => {
  await fs.mkdir(config.processedPath, { recursive: true }).catch(() => {});
};
ensureProcessedDir();

const router = express.Router();

// Upload route - requires authentication and uses multer middleware
// Order matters: authenticate -> multer -> controller
router.post('/upload', 
  authenticate,
  (req, res, next) => {
    console.log('[UPLOAD ROUTE] Request received');
    console.log('[UPLOAD ROUTE] User:', req.user?.username);
    next();
  },
  upload.single('video'),
  (req, res, next) => {
    console.log('[UPLOAD ROUTE] After multer - File:', req.file ? 'Present' : 'Missing');
    if (req.file) {
      console.log('[UPLOAD ROUTE] File size:', req.file.size, 'bytes');
    }
    next();
  },
  uploadVideo
);
router.get('/', authenticate, getVideos);
router.get('/:id', authenticate, getVideoById);
router.delete('/:id', authenticate, deleteVideo);
// Stream route handles authentication internally (supports query param for HTML5 video)
router.get('/:id/stream', streamVideo);

export default router;

