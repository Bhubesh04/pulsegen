# VideoGuard

A complete, production-ready MERN stack application for video upload, sensitivity processing, real-time progress tracking, and secure video streaming.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [System Design](#system-design)
- [Installation & Setup](#installation--setup)
- [API Documentation](#api-documentation)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Database Schema](#database-schema)
- [Video Processing Pipeline](#video-processing-pipeline)
- [Real-Time Updates](#real-time-updates)
- [Security](#security)
- [Deployment](#deployment)

---

## 🎯 Overview

VideoGuard is a full-stack video management platform that allows users to:
- **Upload videos** with validation and progress tracking
- **Process videos** in the background with sensitivity analysis
- **Stream videos** securely with HTTP Range Request support
- **Track progress** in real-time using WebSockets
- **Manage videos** with multi-tenant data isolation

### Key Features

- ✅ JWT Authentication with secure token management
- ✅ Video upload with file validation (MP4, MKV, MOV, AVI, WebM)
- ✅ Background video processing using FFmpeg
- ✅ Real-time progress updates via Socket.io
- ✅ Secure video streaming with seek/pause/resume support
- ✅ Multi-tenant isolation (users only see their own videos)
- ✅ Modern, responsive UI with custom CSS design system
- ✅ Error handling and logging throughout

---

## 🏗️ Architecture

### High-Level Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Browser   │◄───────►│   React     │◄───────►│   Express   │
│  (Frontend) │  HTTP   │   (Vite)    │  REST   │   (Node.js) │
└─────────────┘         └─────────────┘         └─────────────┘
                              │                       │
                              │                       │
                        ┌─────▼─────┐         ┌──────▼──────┐
                        │ Socket.io │◄───────►│   MongoDB   │
                        │  Client   │ WebSocket│  Database   │
                        └───────────┘         └─────────────┘
                                                     │
                                            ┌────────▼────────┐
                                            │  File System    │
                                            │ (uploads/       │
                                            │  processed/)    │
                                            └─────────────────┘
```

### Request Flow

1. **Authentication Flow:**
   ```
   User → Frontend → POST /api/auth/login → Backend → MongoDB → JWT Token → Frontend → localStorage
   ```

2. **Video Upload Flow:**
   ```
   User → Frontend → POST /api/videos/upload → Multer → Save to uploads/ → MongoDB → Background Processing → Socket.io Updates → Frontend
   ```

3. **Video Processing Flow:**
   ```
   Upload Complete → processVideo() → FFmpeg Metadata → Copy to processed/ → Calculate Score → Update MongoDB → Emit Progress → Frontend Updates
   ```

4. **Video Streaming Flow:**
   ```
   User → GET /api/videos/:id/stream → Verify Auth → Check Status → Read File → HTTP Range Request → Stream Chunks → Browser Video Player
   ```

---

## 💻 Tech Stack

### Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| Node.js | Runtime environment | Latest LTS |
| Express.js | Web framework | ^4.18.2 |
| MongoDB | Database | Cloud/Local |
| Mongoose | ODM for MongoDB | ^8.0.3 |
| JWT | Authentication | ^9.0.2 |
| bcryptjs | Password hashing | ^2.4.3 |
| Multer | File uploads | ^1.4.5-lts.1 |
| Socket.io | Real-time communication | ^4.6.1 |
| fluent-ffmpeg | Video processing | ^2.1.2 |
| @ffmpeg-installer/ffmpeg | FFmpeg binaries | ^1.1.0 |
| @ffprobe-installer/ffprobe | FFprobe binaries | ^1.4.1 |
| CORS | Cross-origin requests | ^2.8.5 |
| dotenv | Environment variables | ^16.3.1 |

### Frontend

| Technology | Purpose | Version |
|------------|---------|---------|
| React | UI library | Latest |
| Vite | Build tool | Latest |
| React Router | Routing | Latest |
| Axios | HTTP client | Latest |
| Socket.io-client | WebSocket client | Latest |
| Plain CSS | Styling | Custom design system |

---

## 📁 Project Structure

```
pulsegan/
│
├── backend/                          # Backend API Server
│   ├── src/
│   │   ├── config/                   # Configuration files
│   │   │   ├── db.js                 # MongoDB connection
│   │   │   └── env.js                # Environment variables loader
│   │   │
│   │   ├── models/                   # Mongoose data models
│   │   │   ├── User.js               # User schema
│   │   │   └── Video.js              # Video schema
│   │   │
│   │   ├── routes/                   # Express route definitions
│   │   │   ├── auth.routes.js        # Authentication routes
│   │   │   └── video.routes.js       # Video routes
│   │   │
│   │   ├── controllers/              # Route handlers (business logic)
│   │   │   ├── auth.controller.js    # Auth operations
│   │   │   ├── video.controller.js   # Video CRUD operations
│   │   │   └── stream.controller.js  # Video streaming logic
│   │   │
│   │   ├── middleware/               # Express middleware
│   │   │   └── auth.middleware.js    # JWT authentication middleware
│   │   │
│   │   ├── services/                 # Business logic services
│   │   │   └── videoProcessor.service.js  # Background video processing
│   │   │
│   │   ├── sockets/                  # Socket.io handlers
│   │   │   └── progress.socket.js    # Real-time progress updates
│   │   │
│   │   ├── utils/                    # Utility functions
│   │   │   ├── ffmpeg.util.js        # FFmpeg wrapper functions
│   │   │   └── multer.js             # File upload configuration
│   │   │
│   │   ├── app.js                    # Express app configuration
│   │   └── server.js                 # Server entry point
│   │
│   ├── uploads/                      # Uploaded video files (auto-created)
│   ├── processed/                    # Processed video files (auto-created)
│   ├── .env                          # Environment variables (not in git)
│   ├── .gitignore                    # Git ignore rules
│   ├── package.json                  # Dependencies and scripts
│   └── README.md                     # Backend documentation
│
├── frontend/                         # React Frontend Application
│   ├── src/
│   │   ├── api/                      # API client configuration
│   │   │   └── axios.js              # Axios instance with interceptors
│   │   │
│   │   ├── context/                  # React Context providers
│   │   │   └── AuthContext.jsx       # Authentication context
│   │   │
│   │   ├── pages/                    # Page components
│   │   │   ├── Login.jsx             # Login page
│   │   │   ├── Register.jsx          # Registration page
│   │   │   ├── Dashboard.jsx         # Video list dashboard
│   │   │   ├── Upload.jsx            # Video upload page
│   │   │   └── Player.jsx            # Video player page
│   │   │
│   │   ├── components/               # Reusable components
│   │   │   ├── Navbar.jsx            # Navigation bar
│   │   │   ├── VideoCard.jsx         # Video card component
│   │   │   └── ProgressBar.jsx       # Progress bar component
│   │   │
│   │   ├── styles/                   # CSS stylesheets
│   │   │   ├── global.css            # Global styles and design system
│   │   │   ├── auth.css              # Authentication pages styles
│   │   │   ├── dashboard.css         # Dashboard styles
│   │   │   ├── upload.css            # Upload page styles
│   │   │   ├── player.css            # Player page styles
│   │   │   ├── navbar.css            # Navbar styles
│   │   │   ├── videocard.css         # Video card styles
│   │   │   └── progressbar.css       # Progress bar styles
│   │   │
│   │   ├── socket/                   # Socket.io client
│   │   │   └── socket.js             # Socket connection manager
│   │   │
│   │   ├── App.jsx                   # Main app component with routes
│   │   └── main.jsx                  # React entry point
│   │
│   ├── index.html                    # HTML template
│   ├── vite.config.js                # Vite configuration
│   ├── package.json                  # Dependencies and scripts
│   └── .gitignore                    # Git ignore rules
│
└── README.md                         # This file
```

---

## 🔧 System Design

### Component Interactions

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Pages   │→ │Components│→ │  Context │→ │   API    │  │
│  │          │  │          │  │  (Auth)  │  │ (Axios)  │  │
│  └──────────┘  └──────────┘  └──────────┘  └────┬─────┘  │
│                                                  │          │
│  ┌──────────┐                                    │          │
│  │  Socket  │◄──────────────────────────────────┘          │
│  │  Client  │                                               │
│  └────┬─────┘                                               │
└───────┼─────────────────────────────────────────────────────┘
        │ HTTP/REST                    │ WebSocket
        │                              │
        ▼                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         BACKEND                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Routes  │→ │Middleware│→ │Controller│→ │ Services │  │
│  │          │  │   (Auth) │  │          │  │          │  │
│  └──────────┘  └──────────┘  └──────────┘  └────┬─────┘  │
│                                                  │          │
│  ┌──────────┐  ┌──────────┐                    │          │
│  │  Socket  │→ │  Utils   │                    │          │
│  │  Server  │  │ (FFmpeg) │                    │          │
│  └──────────┘  └──────────┘                    │          │
│                                                  │          │
│  ┌──────────┐  ┌──────────┐                    │          │
│  │  Models  │→ │  MongoDB │◄───────────────────┘          │
│  │ (Schema) │  │          │                               │
│  └──────────┘  └──────────┘                               │
│                                                             │
│  ┌──────────┐  ┌──────────┐                               │
│  │ Multer   │→ │File System│                               │
│  │ (Upload) │  │(uploads/  │                               │
│  └──────────┘  │processed/)│                               │
│                └───────────┘                               │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow: Video Upload & Processing

```
1. USER UPLOADS VIDEO
   │
   ├─► Frontend: Upload.jsx
   │   ├─► Validates file type & size
   │   ├─► Creates FormData
   │   └─► POST /api/videos/upload
   │
   ├─► Backend: video.routes.js
   │   ├─► authenticate middleware (JWT)
   │   ├─► upload.single('video') middleware (Multer)
   │   └─► uploadVideo controller
   │
   ├─► Backend: video.controller.js
   │   ├─► Validates req.file
   │   ├─► Creates Video document in MongoDB
   │   ├─► Saves file to uploads/
   │   └─► Triggers background processing (fire-and-forget)
   │
   ├─► Backend: videoProcessor.service.js
   │   ├─► Updates status: 'processing'
   │   ├─► Extracts metadata (FFmpeg)
   │   ├─► Copies to processed/
   │   ├─► Calculates sensitivity score
   │   ├─► Updates status: 'safe' or 'flagged'
   │   └─► Emits progress via Socket.io
   │
   └─► Frontend: Socket listener
       ├─► Receives progress updates
       ├─► Updates UI (ProgressBar)
       └─► Redirects to dashboard on completion
```

---

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (running locally or connection string)
- **FFmpeg** (automatically installed via npm packages)

### Step 1: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/videoguard
# Or MongoDB Atlas:
# MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/videoguard
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE=500000000
```

**⚠️ Important**: Change `JWT_SECRET` to a strong random string in production!

### Step 2: Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file (optional):

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Step 3: Run Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# or for development with auto-reload:
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Backend: `http://localhost:5000`  
Frontend: `http://localhost:5173`

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Endpoints

#### Authentication

##### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

##### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

##### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>

Response: 200 OK
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Videos

##### Upload Video
```http
POST /api/videos/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
  - video: File (MP4, MKV, MOV, AVI, WebM, max 500MB)
  - title: String

Response: 201 Created
{
  "success": true,
  "message": "Video uploaded successfully",
  "videoId": "507f1f77bcf86cd799439012",
  "video": {
    "id": "507f1f77bcf86cd799439012",
    "title": "My Video",
    "status": "processing",
    "processingProgress": 0,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

##### Get All Videos
```http
GET /api/videos
Authorization: Bearer <token>

Response: 200 OK
{
  "videos": [
    {
      "id": "507f1f77bcf86cd799439012",
      "title": "My Video",
      "originalFilename": "video.mp4",
      "fileSize": 10485760,
      "duration": 120,
      "status": "safe",
      "processingProgress": 100,
      "sensitivityScore": 45,
      "uploadedBy": "john_doe",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "processedAt": "2024-01-01T00:02:00.000Z"
    }
  ]
}
```

##### Get Video by ID
```http
GET /api/videos/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "video": {
    "id": "507f1f77bcf86cd799439012",
    "title": "My Video",
    "originalFilename": "video.mp4",
    "fileSize": 10485760,
    "duration": 120,
    "status": "safe",
    "processingProgress": 100,
    "sensitivityScore": 45,
    "uploadedBy": "john_doe",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "processedAt": "2024-01-01T00:02:00.000Z"
  }
}
```

##### Delete Video
```http
DELETE /api/videos/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Video deleted successfully"
}
```

##### Stream Video
```http
GET /api/videos/:id/stream?token=<jwt-token>
Authorization: Bearer <token>
# Or use token as query parameter for HTML5 video tag compatibility

Headers: Range: bytes=0-1023 (optional, for seeking)

Response: 206 Partial Content (with Range) or 200 OK (full file)
Content-Type: video/mp4
Content-Range: bytes 0-1023/10485760 (if Range header)
```

---

## 🎨 Frontend Architecture

### Component Hierarchy

```
App.jsx
├── BrowserRouter (from main.jsx)
│   ├── AuthProvider (from main.jsx)
│   │   └── Routes
│   │       ├── /login → Login.jsx
│   │       ├── /register → Register.jsx
│   │       ├── /dashboard → PrivateRoute → Navbar + Dashboard.jsx
│   │       ├── /upload → PrivateRoute → Navbar + Upload.jsx
│   │       └── /player/:id → PrivateRoute → Navbar + Player.jsx
```

### Key Components

#### AuthContext (`context/AuthContext.jsx`)
- Manages authentication state
- Provides `user`, `login()`, `register()`, `logout()` functions
- Stores JWT token in localStorage
- Validates token on app load

#### PrivateRoute (`App.jsx`)
- Protects routes requiring authentication
- Redirects to `/login` if not authenticated
- Shows loading state during token validation

#### Pages

**Login/Register:**
- Form validation
- API calls via AuthContext
- Error handling and display

**Dashboard:**
- Fetches user's videos on mount
- Listens to Socket.io for progress updates
- Displays VideoCard components in grid
- Handles video deletion

**Upload:**
- File selection and validation
- FormData creation and upload
- Upload progress tracking
- Socket.io listener for processing progress
- Redirects to dashboard on completion

**Player:**
- Fetches video metadata
- Displays HTML5 video player
- Uses streaming endpoint with token

### State Management

- **Global State**: AuthContext (authentication)
- **Local State**: React hooks (useState, useEffect) in components
- **Real-Time State**: Socket.io listeners for progress updates

### Styling System

- **Design System**: CSS variables in `global.css`
- **Component Styles**: Separate CSS files per component/page
- **Modern Features**: 
  - CSS Grid/Flexbox layouts
  - Gradient backgrounds
  - Glassmorphism effects
  - Smooth animations
  - Responsive design

---

## ⚙️ Backend Architecture

### Application Structure

#### Express App Setup (`app.js`)

```javascript
// Middleware order is critical:
1. CORS configuration
2. Body parsers (JSON, URL-encoded)
3. Routes (auth, videos)
4. Error handling middleware
```

#### Server Entry (`server.js`)

```javascript
1. Load environment variables (dotenv)
2. Connect to MongoDB
3. Start HTTP server
4. Initialize Socket.io
5. Handle unhandled promise rejections
```

### Route Organization

```
/api/auth/*
  ├── POST /register
  ├── POST /login
  └── GET /profile (protected)

/api/videos/*
  ├── POST /upload (protected)
  ├── GET / (protected)
  ├── GET /:id (protected)
  ├── DELETE /:id (protected)
  └── GET /:id/stream (protected, supports query param)
```

### Middleware Chain

```
Request → CORS → Body Parsers → Routes → Controllers → Response
                                    ↓
                            Auth Middleware (for protected routes)
                                    ↓
                            Multer (for upload route)
```

### Authentication Flow

```
1. User sends credentials → /api/auth/login
2. Backend validates credentials → MongoDB query
3. If valid → Generate JWT token
4. Return token to frontend
5. Frontend stores token in localStorage
6. Subsequent requests include: Authorization: Bearer <token>
7. Auth middleware verifies token → Extract userId
8. Attach user object to req.user
```

### File Upload Flow (Multer)

```
1. Request with multipart/form-data
2. Multer middleware intercepts
3. Validates file type (video only)
4. Checks file size (max 500MB)
5. Generates unique filename
6. Saves to uploads/ directory
7. Attaches file info to req.file
8. Controller receives req.file
```

---

## 🗄️ Database Schema

### User Model

```javascript
{
  _id: ObjectId,
  username: String (required, unique, 3-30 chars),
  email: String (required, unique, valid email),
  password: String (required, hashed with bcrypt, min 6 chars),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Indexes:**
- `username`: unique
- `email`: unique

### Video Model

```javascript
{
  _id: ObjectId,
  title: String (required),
  filename: String (stored filename),
  originalFilename: String (original upload name),
  filePath: String (path to uploaded file),
  processedFilePath: String (path to processed file),
  mimeType: String,
  fileSize: Number (bytes),
  duration: Number (seconds),
  uploadedBy: ObjectId (ref: User),
  status: String (enum: 'processing', 'safe', 'flagged', 'error'),
  processingProgress: Number (0-100),
  sensitivityScore: Number (0-100),
  processedAt: Date,
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Indexes:**
- `uploadedBy`: for querying user's videos
- `status`: for filtering by status

**Relationships:**
- `uploadedBy` → User (one-to-many)

---

## 🎬 Video Processing Pipeline

### Processing Stages

```
1. UPLOADED
   ├─ File saved to uploads/
   ├─ Video document created in MongoDB
   └─ Status: 'processing', Progress: 0%

2. METADATA EXTRACTION
   ├─ FFprobe extracts video metadata
   ├─ Duration, resolution, codec info
   └─ Updates video document

3. FILE PROCESSING
   ├─ Copy file to processed/ directory
   ├─ Simulates sensitivity analysis
   └─ Progress: 0% → 90%

4. SCORE CALCULATION
   ├─ Calculate sensitivity score (0-100)
   ├─ Random score for simulation
   └─ Progress: 95% → 98%

5. COMPLETION
   ├─ Determine final status:
   │   ├─ Score < 70 → 'safe'
   │   └─ Score >= 70 → 'flagged'
   ├─ Update video document
   └─ Progress: 100%

6. ERROR HANDLING
   └─ If any stage fails → Status: 'error'
```

### Processing Service (`videoProcessor.service.js`)

**Key Functions:**

1. **processVideo(videoId, io)**
   - Main processing orchestrator
   - Handles all stages sequentially
   - Emits progress updates via Socket.io
   - Updates MongoDB at each stage
   - Handles errors gracefully

2. **getVideoMetadata(videoPath)** (`utils/ffmpeg.util.js`)
   - Uses FFprobe to extract metadata
   - Returns duration, resolution, etc.
   - Handles errors gracefully (returns defaults)

3. **processVideoSensitivity(inputPath, outputPath, progressCallback)**
   - Copies file to processed directory
   - Simulates processing with progress updates
   - Currently uses file copy (can be extended for real analysis)

4. **calculateSensitivityScore(videoPath)**
   - Simulates sensitivity analysis
   - Returns random score 0-100
   - Can be replaced with actual ML/AI analysis

### FFmpeg Configuration

- Uses `@ffmpeg-installer/ffmpeg` and `@ffprobe-installer/ffprobe`
- Paths configured automatically on server startup
- Handles Windows, macOS, and Linux
- Logs paths on startup for debugging

---

## 🔔 Real-Time Updates

### Socket.io Architecture

```
┌─────────────┐                    ┌─────────────┐
│   Frontend  │◄──WebSocket────────►│   Backend   │
│             │                    │             │
│ Socket Client                   │ Socket Server│
│             │                    │             │
└─────────────┘                    └─────────────┘
```

### Connection Flow

```
1. Frontend: getSocket() → Connects with auth token
2. Backend: authenticateSocket middleware → Verifies JWT
3. Backend: setupSocketHandlers → Joins user to room
4. Backend: processVideo() → Emits progress events
5. Frontend: Listens to 'video-progress-{videoId}' → Updates UI
```

### Events

**Server → Client:**
- `video-progress-{videoId}`: Emitted during processing
  ```javascript
  {
    progress: 0-100,
    status: 'processing' | 'safe' | 'flagged' | 'error',
    sensitivityScore?: number
  }
  ```

**Client → Server:**
- Connection with `auth.token` in handshake

### Usage Example

```javascript
// Frontend
const socket = getSocket();
socket.on('video-progress-123', (data) => {
  setProcessingProgress(data.progress);
  setStatus(data.status);
});
```

---

## 🔒 Security

### Authentication

- **JWT Tokens**: Secure, stateless authentication
- **Password Hashing**: bcrypt with salt rounds (12)
- **Token Expiry**: Configurable (default: 7 days)
- **Token Storage**: localStorage (frontend)

### Authorization

- **Protected Routes**: Middleware checks JWT token
- **User Isolation**: Users can only access their own videos
- **Multi-Tenant**: Database queries filtered by userId

### File Upload Security

- **File Type Validation**: Only video files allowed
- **File Size Limits**: Maximum 500MB
- **Filename Sanitization**: Removes special characters
- **Unique Filenames**: Timestamp + random + sanitized name

### API Security

- **CORS**: Configured for specific frontend origin
- **Input Validation**: Validates all user inputs
- **Error Handling**: No sensitive data in error messages
- **Rate Limiting**: Can be added for production

### Video Streaming Security

- **Authentication Required**: Token verified before streaming
- **User Access Control**: Users can only stream their own videos
- **Status Check**: Only processed videos (safe/flagged) can be streamed
- **HTTP Range Requests**: Efficient partial content delivery

---

## 🚢 Deployment

### Backend Deployment

1. **Environment Variables:**
   ```env
   NODE_ENV=production
   PORT=5000
   MONGO_URI=<production-mongodb-uri>
   JWT_SECRET=<strong-random-secret>
   FRONTEND_URL=<production-frontend-url>
   ```

2. **Process Manager (PM2):**
   ```bash
   npm install -g pm2
   pm2 start backend/src/server.js --name videoguard-backend
   pm2 save
   pm2 startup
   ```

3. **Reverse Proxy (Nginx):**
   ```nginx
   server {
     listen 80;
     server_name api.yourdomain.com;
     
     location / {
       proxy_pass http://localhost:5000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

### Frontend Deployment

1. **Build for Production:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Serve Static Files:**
   - Option 1: Nginx
   - Option 2: Serve from backend (Express static)
   - Option 3: CDN (Cloudflare, AWS CloudFront)

3. **Environment Variables:**
   ```env
   VITE_API_URL=https://api.yourdomain.com/api
   VITE_SOCKET_URL=https://api.yourdomain.com
   ```

### File Storage

For production, consider:
- **Cloud Storage**: AWS S3, Google Cloud Storage, Azure Blob
- **CDN**: For video streaming
- **Database**: MongoDB Atlas (managed)

### Monitoring

- **Logging**: Winston, Morgan for HTTP logs
- **Error Tracking**: Sentry, Rollbar
- **Health Checks**: `/api/health` endpoint
- **Metrics**: Prometheus, Grafana

---

## 📝 Code Style & Conventions

### Backend

- **ES Modules**: Uses `import/export` syntax
- **Async/Await**: Prefer async/await over callbacks
- **Error Handling**: Try-catch blocks with proper error responses
- **Logging**: Console logs with prefixes for filtering
- **File Organization**: Feature-based folder structure

### Frontend

- **Functional Components**: All components use function syntax
- **Hooks**: useState, useEffect for state and side effects
- **Context API**: For global state (authentication)
- **CSS Modules**: Separate CSS files per component
- **Error Boundaries**: Can be added for production

---

## 🐛 Troubleshooting

### Common Issues

**1. FFmpeg not found**
- Ensure packages are installed: `npm install`
- Check server logs for FFmpeg path confirmation
- Verify `@ffmpeg-installer` packages are in node_modules

**2. MongoDB connection error**
- Verify MongoDB is running
- Check `MONGO_URI` in `.env`
- Test connection string format

**3. CORS errors**
- Ensure `FRONTEND_URL` matches your frontend URL
- Check browser console for specific CORS error
- Verify backend is running on correct port

**4. Video upload fails**
- Check file size (max 500MB)
- Verify file type is supported
- Check `uploads/` directory permissions
- Review backend logs for Multer errors

**5. Socket.io connection fails**
- Verify token is being sent in auth
- Check backend Socket.io logs
- Ensure WebSocket is not blocked by firewall

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Socket.io Documentation](https://socket.io/docs/)
- [FFmpeg Documentation](https://ffmpeg.org/documentation.html)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)

---

## 📄 License

ISC

---

## 🤝 Contributing

This is a production-ready template. Feel free to extend and customize for your needs.

---

**Built with ❤️ using the MERN stack**
