import Video from '../models/Video.js';
import { createReadStream, statSync } from 'fs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';

export const streamVideo = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get token from header or query parameter (for HTML5 video tag compatibility)
    let token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      token = req.query.token;
    }
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    // Users can only stream their own videos
    const filter = { _id: id, uploadedBy: user._id };

    const video = await Video.findOne(filter);
    
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Only stream fully processed videos
    if (!video.processedFilePath || (video.status !== 'safe' && video.status !== 'flagged')) {
      return res.status(403).json({ 
        message: 'Video is not ready for streaming',
        status: video.status 
      });
    }

    const filePath = video.processedFilePath;
    const stat = statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      // Parse Range header
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const file = createReadStream(filePath, { start, end });
      
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      };
      
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      // Send entire file
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      };
      
      res.writeHead(200, head);
      createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    console.error('Stream error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Streaming failed', error: error.message });
    }
  }
};

