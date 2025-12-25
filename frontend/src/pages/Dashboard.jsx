import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { getSocket } from '../socket/socket';
import VideoCard from '../components/VideoCard';
import '../styles/dashboard.css';

const Dashboard = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchVideos();
  }, [user, navigate]);

  // Setup socket listeners for real-time progress updates
  useEffect(() => {
    if (!user || videos.length === 0) return;

    const socket = getSocket();
    const progressHandlers = {};
    
    videos.forEach(video => {
      if (video.status === 'processing' || video.status === 'uploading') {
        const handler = (data) => {
          setVideos(prevVideos => 
            prevVideos.map(v => 
              v.id === video.id 
                ? { ...v, processingProgress: data.progress, status: data.status, sensitivityScore: data.sensitivityScore || v.sensitivityScore }
                : v
            )
          );
        };
        progressHandlers[video.id] = handler;
        socket.on(`video-progress-${video.id}`, handler);
      }
    });

    return () => {
      // Cleanup: remove all progress listeners
      Object.keys(progressHandlers).forEach(videoId => {
        socket.off(`video-progress-${videoId}`, progressHandlers[videoId]);
      });
    };
  }, [videos, user]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/videos');
      setVideos(response.data.videos);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }

    try {
      await api.delete(`/videos/${videoId}`);
      setVideos(videos.filter(v => v.id !== videoId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete video');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading videos...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>My Videos</h1>
        <button onClick={() => navigate('/upload')} className="btn btn-primary">
          Upload Video
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {videos.length === 0 ? (
        <div className="empty-state">
          <p>No videos uploaded yet.</p>
          <button onClick={() => navigate('/upload')} className="btn btn-primary">
            Upload Your First Video
          </button>
        </div>
      ) : (
        <div className="videos-grid">
          {videos.map(video => (
            <VideoCard 
              key={video.id} 
              video={video} 
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;

