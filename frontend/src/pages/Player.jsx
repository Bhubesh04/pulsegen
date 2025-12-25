import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import '../styles/player.css';

const Player = () => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const videoRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchVideo();
  }, [id, user, navigate]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/videos/${id}`);
      setVideo(response.data.video);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch video');
    } finally {
      setLoading(false);
    }
  };

  const getVideoUrl = () => {
    const token = localStorage.getItem('token');
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${apiUrl.replace('/api', '')}/api/videos/${id}/stream?token=${token}`;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  };

  if (loading) {
    return (
      <div className="player-container">
        <div className="loading">Loading video...</div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="player-container">
        <div className="error-message">{error || 'Video not found'}</div>
        <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="player-container">
      <div className="player-header">
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
          ← Back to Dashboard
        </button>
        <h1>{video.title}</h1>
      </div>

      <div className="player-content">
        <div className="video-wrapper">
          <video
            ref={videoRef}
            controls
            className="video-player"
            src={getVideoUrl()}
            crossOrigin="anonymous"
          >
            Your browser does not support the video tag.
          </video>
        </div>

        <div className="video-details">
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <span className={`detail-value status-${video.status}`}>
              {video.status}
            </span>
          </div>
          
          {video.sensitivityScore !== null && (
            <div className="detail-row">
              <span className="detail-label">Sensitivity Score:</span>
              <span className="detail-value">{video.sensitivityScore}/100</span>
            </div>
          )}
          
          <div className="detail-row">
            <span className="detail-label">File Size:</span>
            <span className="detail-value">{formatFileSize(video.fileSize)}</span>
          </div>
          
          {video.duration && (
            <div className="detail-row">
              <span className="detail-label">Duration:</span>
              <span className="detail-value">{Math.round(video.duration)} seconds</span>
            </div>
          )}
          
          <div className="detail-row">
            <span className="detail-label">Uploaded By:</span>
            <span className="detail-value">{video.uploadedBy}</span>
          </div>
          
          <div className="detail-row">
            <span className="detail-label">Uploaded:</span>
            <span className="detail-value">
              {new Date(video.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;

