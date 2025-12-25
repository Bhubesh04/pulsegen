# VideoGuard Backend

Backend API for VideoGuard - Video upload, processing, and streaming service.

## Features

- JWT Authentication with role-based access control
- Video upload with Multer
- FFmpeg-based video processing
- Real-time progress tracking with Socket.io
- Secure video streaming with HTTP Range Requests
- Multi-tenant data isolation

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file in the backend directory:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/videoguard
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRY=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE=500000000
```

3. Ensure MongoDB is running locally or update `MONGO_URI`

4. Ensure FFmpeg is installed on your system:
   - Windows: Download from https://ffmpeg.org/download.html
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt-get install ffmpeg`

5. Create required directories:
   - `uploads/` - for uploaded videos
   - `processed/` - for processed videos

6. Run the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires auth)

### Videos
- `POST /api/videos/upload` - Upload video (requires auth, multipart/form-data)
- `GET /api/videos` - Get all videos (multi-tenant isolated)
- `GET /api/videos/:id` - Get video by ID
- `DELETE /api/videos/:id` - Delete video
- `GET /api/videos/:id/stream` - Stream video (HTTP Range Request support)

## Authentication

Include JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Socket.io

Connect to socket.io with authentication token:
```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

Listen for video progress updates:
```javascript
socket.on('video-progress-{videoId}', (data) => {
  console.log('Progress:', data.progress);
  console.log('Status:', data.status);
});
```

