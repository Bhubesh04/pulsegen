import Video from '../models/Video.js';
import { processVideoSensitivity, calculateSensitivityScore, getVideoMetadata } from '../utils/ffmpeg.util.js';
import { config } from '../config/env.js';
import { join } from 'path';
import { randomBytes } from 'crypto';

/**
 * Process video in background after upload
 */
export const processVideo = async (videoId, io) => {
  console.log(`[PROCESSING] Starting video processing for ID: ${videoId}`);
  
  try {
    let video = await Video.findById(videoId);
    if (!video) {
      throw new Error('Video not found');
    }

    console.log(`[PROCESSING] Video found: ${video.title}`);

    // Update status to processing
    video.status = 'processing';
    video.processingProgress = 0;
    await video.save();

    // Emit initial progress (if io is available)
    if (io) {
      io.emit(`video-progress-${videoId}`, { progress: 0, status: 'processing' });
    }

    // Get video metadata (duration) - safely handle errors
    try {
      console.log(`[PROCESSING] Extracting video metadata...`);
      const metadata = await getVideoMetadata(video.filePath);
      if (metadata && metadata.format && metadata.format.duration) {
        video.duration = Math.round(metadata.format.duration);
        await video.save();
        console.log(`[PROCESSING] Video duration extracted: ${video.duration}s`);
      } else {
        console.warn(`[PROCESSING] Metadata extraction returned no duration, continuing without it`);
      }
    } catch (err) {
      console.warn(`[PROCESSING] Warning: Error getting video metadata (continuing anyway):`, err.message);
    }

    // Generate processed file path
    const processedFilename = `${randomBytes(16).toString('hex')}.mp4`;
    const processedFilePath = join(config.processedPath, processedFilename);

    console.log(`[PROCESSING] Starting video processing (copy operation)...`);

    // Process video (simulates sensitivity analysis)
    // The processVideoSensitivity function will handle progress updates
    await processVideoSensitivity(video.filePath, processedFilePath, async (percent) => {
      // Update progress from processing callback
      try {
        const currentVideo = await Video.findById(videoId);
        if (currentVideo) {
          currentVideo.processingProgress = Math.min(percent, 90);
          await currentVideo.save();
          if (io) {
            io.emit(`video-progress-${videoId}`, { 
              progress: currentVideo.processingProgress, 
              status: 'processing' 
            });
          }
        }
      } catch (err) {
        console.error('Error updating progress:', err);
      }
    });

    console.log(`[PROCESSING] Video processing (copy) completed`);

    // Update progress to 95% after processing completes, then 98% before calculating score
    video = await Video.findById(videoId);
    if (video) {
      video.processingProgress = 95;
      await video.save();
      if (io) {
        io.emit(`video-progress-${videoId}`, { 
          progress: 95, 
          status: 'processing' 
        });
      }

      // Small delay, then update to 98%
      await new Promise(resolve => setTimeout(resolve, 200));
      video.processingProgress = 98;
      await video.save();
      if (io) {
        io.emit(`video-progress-${videoId}`, { 
          progress: 98, 
          status: 'processing' 
        });
      }
    }

    console.log(`[PROCESSING] Calculating sensitivity score...`);

    // Calculate sensitivity score
    const sensitivityScore = await calculateSensitivityScore(processedFilePath);
    
    console.log(`[PROCESSING] Sensitivity score calculated: ${sensitivityScore}`);
    
    // Update video with final data
    video = await Video.findById(videoId);
    if (!video) {
      throw new Error('Video not found during final update');
    }
    
    video.sensitivityScore = sensitivityScore;
    video.processingProgress = 100;
    video.processedFilePath = processedFilePath;
    video.processedAt = new Date();
    
    // Determine status based on score (threshold: 70)
    video.status = sensitivityScore >= 70 ? 'flagged' : 'safe';
    
    await video.save();

    console.log(`[PROCESSING] Processing completed successfully. Final status: ${video.status}`);

    // Emit completion
    if (io) {
      io.emit(`video-progress-${videoId}`, { 
        progress: 100, 
        status: video.status,
        sensitivityScore
      });
    }

    return video;
  } catch (error) {
    console.error(`[PROCESSING] ERROR processing video ${videoId}:`, error.message);
    console.error(`[PROCESSING] Error stack:`, error.stack);
    
    // Update video status to error - use let since we might need to reassign
    let video;
    try {
      video = await Video.findById(videoId);
      if (video) {
        video.status = 'error';
        await video.save();
        console.log(`[PROCESSING] Video status updated to 'error'`);
        if (io) {
          io.emit(`video-progress-${videoId}`, { 
            progress: video.processingProgress || 0, 
            status: 'error',
            error: error.message
          });
        }
      }
    } catch (updateError) {
      console.error(`[PROCESSING] Failed to update video status to error:`, updateError.message);
    }
    
    // Don't throw error - let background processing continue
    // The error status has been saved to the database
    return null;
  }
};

