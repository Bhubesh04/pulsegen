import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ffprobeInstaller from '@ffprobe-installer/ffprobe';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure FFmpeg and FFprobe paths
try {
  ffmpeg.setFfmpegPath(ffmpegInstaller.path);
  console.log('✓ FFmpeg path loaded:', ffmpegInstaller.path);
} catch (err) {
  console.warn('Warning: Could not set FFmpeg path:', err.message);
}

try {
  ffmpeg.setFfprobePath(ffprobeInstaller.path);
  console.log('✓ FFprobe path loaded:', ffprobeInstaller.path);
} catch (err) {
  console.warn('Warning: Could not set FFprobe path:', err.message);
}

/**
 * Get video metadata (duration, resolution, etc.)
 * Returns safe defaults if metadata extraction fails
 */
export const getVideoMetadata = (videoPath) => {
  return new Promise((resolve) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        console.warn('Warning: Could not extract video metadata:', err.message);
        // Return default metadata structure if extraction fails
        resolve({
          format: {
            duration: null,
            size: null
          }
        });
        return;
      }
      resolve(metadata);
    });
  });
};

/**
 * Process video for sensitivity analysis
 * This is a simulation - in production, you'd integrate actual content analysis APIs
 * For now, we just copy the file and simulate progress to make it faster and more reliable
 */
export const processVideoSensitivity = async (inputPath, outputPath, progressCallback) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Ensure output directory exists
      const outputDir = dirname(outputPath);
      await fs.mkdir(outputDir, { recursive: true });

      // Simulate progress updates (more reliable than FFmpeg progress for small/fast videos)
      let progress = 0;
      let isComplete = false;
      const progressInterval = setInterval(() => {
        if (!isComplete && progress < 85) {
          progress += 15;
          if (progressCallback) {
            progressCallback(progress);
          }
        } else {
          clearInterval(progressInterval);
        }
      }, 300);

      // Copy the file (faster than re-encoding, and this is just a simulation anyway)
      // In production, you would do actual content analysis here
      await fs.copyFile(inputPath, outputPath);

      // Mark as complete and clear interval
      isComplete = true;
      clearInterval(progressInterval);
      
      // Set final progress to 90%
      if (progressCallback) {
        progressCallback(90);
      }

      // Simulate a brief processing delay
      await new Promise(resolve => setTimeout(resolve, 500));

      resolve({
        success: true,
        outputPath
      });
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Calculate a simulated sensitivity score (0-100)
 * In production, use actual content analysis API
 */
export const calculateSensitivityScore = async (videoPath) => {
  // Simulate analysis delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Random score between 0-100 for simulation
  // In production, this would analyze video content
  const score = Math.floor(Math.random() * 100);
  
  return score;
};
