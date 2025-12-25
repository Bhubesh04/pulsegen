import Video from '../models/Video.js';
import { processVideo } from '../services/videoProcessor.service.js';
import { config } from '../config/env.js';
import { randomBytes } from 'crypto';
import { join } from 'path';
import { promises as fs } from 'fs';

export const uploadVideo = async (req, res) => {
  console.log('=== UPLOAD REQUEST START ===');
  console.log('Timestamp:', new Date().toISOString());
  console.log('File present:', !!req.file);
  console.log('Body:', req.body);
  console.log('Body keys:', Object.keys(req.body || {}));
  console.log('User authenticated:', !!req.user);
  if (req.user) {
    console.log('User ID:', req.user._id);
    console.log('User username:', req.user.username);
  }

  try {
    // Check if file exists
    if (!req.file) {
      console.error('ERROR: No file in request');
      return res.status(400).json({ 
        success: false,
        message: 'No video file provided. Please select a video file.' 
      });
    }

    console.log('File details:', {
      filename: req.file.filename,
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path
    });

    // Validate title
    const { title } = req.body;
    if (!title || !title.trim()) {
      console.error('ERROR: Title missing');
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ 
        success: false,
        message: 'Video title is required' 
      });
    }

    console.log('Creating video document in MongoDB...');

    // Create video document with all required fields
    const video = new Video({
      title: title.trim(),
      filename: req.file.filename,
      originalFilename: req.file.originalname,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedBy: req.user._id,
      status: 'processing',
      processingProgress: 0
    });

    // Save to MongoDB
    await video.save();
    const videoId = video._id.toString();
    console.log('✓ Video saved to MongoDB:', videoId);

    // Start background processing (don't await - fire and forget)
    const io = req.app.get('io');
    if (io) {
      processVideo(videoId, io).catch(err => {
        console.error('Background processing error:', err);
      });
    } else {
      console.warn('Socket.io not available, processing will not send real-time updates');
      processVideo(videoId, null).catch(err => {
        console.error('Background processing error:', err);
      });
    }

    console.log('✓ Sending success response...');
    console.log('=== UPLOAD REQUEST END ===');

    // Return success response - ALWAYS send response
    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      videoId: videoId,
      video: {
        id: videoId,
        title: video.title,
        status: video.status,
        processingProgress: video.processingProgress,
        createdAt: video.createdAt
      }
    });
  } catch (error) {
    console.error('=== UPLOAD ERROR ===');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      await fs.unlink(req.file.path).catch(err => {
        console.error('Error deleting uploaded file:', err);
      });
    }
    
    // ALWAYS send error response
    res.status(500).json({ 
      success: false,
      message: 'Video upload failed',
      error: error.message 
    });
  }
};

export const getVideos = async (req, res) => {
  try {
    // Users see only their own videos
    const filter = { uploadedBy: req.user._id };
    
    const videos = await Video.find(filter)
      .populate('uploadedBy', 'username email')
      .sort({ createdAt: -1 })
      .select('-filePath -processedFilePath');

    res.json({
      videos: videos.map(video => ({
        id: video._id,
        title: video.title,
        originalFilename: video.originalFilename,
        fileSize: video.fileSize,
        duration: video.duration,
        status: video.status,
        processingProgress: video.processingProgress,
        sensitivityScore: video.sensitivityScore,
        uploadedBy: video.uploadedBy.username,
        createdAt: video.createdAt,
        processedAt: video.processedAt
      }))
    });
  } catch (error) {
    console.error('Get videos error:', error);
    res.status(500).json({ message: 'Failed to fetch videos', error: error.message });
  }
};

export const getVideoById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Users can only access their own videos
    const filter = { _id: id, uploadedBy: req.user._id };

    const video = await Video.findOne(filter).populate('uploadedBy', 'username email');
    
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Only allow streaming if video is processed and safe
    if (video.status !== 'safe' && video.status !== 'flagged') {
      return res.status(403).json({ 
        message: 'Video is not ready for streaming',
        status: video.status 
      });
    }

    res.json({
      video: {
        id: video._id,
        title: video.title,
        originalFilename: video.originalFilename,
        fileSize: video.fileSize,
        duration: video.duration,
        status: video.status,
        processingProgress: video.processingProgress,
        sensitivityScore: video.sensitivityScore,
        uploadedBy: video.uploadedBy.username,
        createdAt: video.createdAt,
        processedAt: video.processedAt
      }
    });
  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({ message: 'Failed to fetch video', error: error.message });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Users can only delete their own videos
    const filter = { _id: id, uploadedBy: req.user._id };

    const video = await Video.findOne(filter);
    
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Delete files
    await fs.unlink(video.filePath).catch(() => {});
    if (video.processedFilePath) {
      await fs.unlink(video.processedFilePath).catch(() => {});
    }

    // Delete document
    await Video.findByIdAndDelete(id);

    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({ message: 'Failed to delete video', error: error.message });
  }
};

