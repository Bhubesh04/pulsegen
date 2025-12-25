import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { getSocket } from '../socket/socket';
import ProgressBar from '../components/ProgressBar';
import '../styles/upload.css';

const Upload = () => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [uploadedVideoId, setUploadedVideoId] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Setup socket listener for processing progress
    const socket = getSocket();
    
    const handleProgress = (data) => {
      if (uploadedVideoId && data.progress !== undefined) {
        setProcessingProgress(data.progress);
        if (data.status) {
          setStatus(data.status);
        }
        
        // If processing is complete, redirect to dashboard after a delay
        if (data.progress === 100) {
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        }
      }
    };

    if (uploadedVideoId) {
      socket.on(`video-progress-${uploadedVideoId}`, handleProgress);
    }

    return () => {
      if (uploadedVideoId) {
        socket.off(`video-progress-${uploadedVideoId}`, handleProgress);
      }
    };
  }, [uploadedVideoId, navigate, user]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = ['video/mp4', 'video/x-matroska', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
      if (!validTypes.includes(selectedFile.type)) {
        setError('Invalid file type. Please upload MP4, MKV, MOV, AVI, or WebM files.');
        setFile(null);
        return;
      }
      
      // Validate file size (500MB limit)
      if (selectedFile.size > 500 * 1024 * 1024) {
        setError('File size must be less than 500MB.');
        return;
      }
      
      setFile(selectedFile);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('Please enter a video title');
      return;
    }
    
    if (!file) {
      setError('Please select a video file');
      return;
    }

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title);

    try {
      setUploading(true);
      setError('');
      setUploadProgress(0);
      setProcessingProgress(0);
      setStatus('uploading');

      console.log('[FRONTEND] Starting upload...');
      console.log('[FRONTEND] File:', file.name, 'Size:', file.size, 'Type:', file.type);
      console.log('[FRONTEND] Title:', title);
      console.log('[FRONTEND] FormData entries:', Array.from(formData.entries()).map(([k, v]) => [k, v instanceof File ? v.name : v]));
      
      // Axios automatically sets Content-Type to multipart/form-data with boundary
      // Do NOT manually set Content-Type header - let browser set it
      const response = await api.post('/videos/upload', formData, {
        timeout: 300000, // 5 minute timeout for large files
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
            console.log('[FRONTEND] Upload progress:', percentCompleted + '%', progressEvent.loaded, '/', progressEvent.total);
          }
        }
      });

      console.log('Upload successful!', response.data);
      
      // CRITICAL: Reset uploading state
      setUploading(false);
      setUploadProgress(100);
      
      // Get videoId from response (support both formats)
      const videoId = response.data.videoId || response.data.video?.id;
      if (videoId) {
        setUploadedVideoId(videoId);
        setStatus('processing');
      } else {
        setError('Upload successful but video ID not received');
        setStatus('');
      }
      
      // Reset form
      setTitle('');
      setFile(null);
      
    } catch (err) {
      console.error('Upload error:', err);
      console.error('Error response:', err.response?.data);
      
      // CRITICAL: Always reset uploading state on error
      setUploading(false);
      setUploadProgress(0);
      setStatus('');
      
      // Get error message
      let errorMessage = 'Upload failed. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      } else if (err.code === 'ECONNABORTED') {
        errorMessage = 'Upload timeout. File may be too large.';
      }
      
      setError(errorMessage);
      
      // Reset form on error
      setFile(null);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <h1>Upload Video</h1>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="upload-form">
          <div className="form-group">
            <label htmlFor="title">Video Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={uploading || status === 'processing'}
              placeholder="Enter video title"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="file">Select Video File</label>
            <input
              type="file"
              id="file"
              accept="video/mp4,video/x-matroska,video/quicktime,video/x-msvideo,video/webm"
              onChange={handleFileChange}
              required
              disabled={uploading || status === 'processing'}
            />
            {file && (
              <div className="file-info">
                <p>Selected: {file.name}</p>
                <p>Size: {(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            )}
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="upload-progress">
              <p>Uploading: {uploadProgress}%</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {status === 'processing' && (
            <ProgressBar progress={processingProgress} status={status} />
          )}

          {status === 'safe' || status === 'flagged' ? (
            <div className="success-message">
              Processing complete! Status: {status}. Redirecting to dashboard...
            </div>
          ) : null}
          
          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={uploading || status === 'processing' || !file || !title.trim()}
          >
            {uploading ? 'Uploading...' : status === 'processing' ? 'Processing...' : 'Upload Video'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Upload;

