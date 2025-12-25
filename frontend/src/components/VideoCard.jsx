import { Link } from 'react-router-dom';
import '../styles/videocard.css';

const VideoCard = ({ video, onDelete }) => {
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'status-safe';
      case 'flagged': return 'status-flagged';
      case 'processing': return 'status-processing';
      case 'uploading': return 'status-uploading';
      case 'error': return 'status-error';
      default: return '';
    }
  };

  return (
    <div className="video-card">
      <div className="video-card-header">
        <h3 className="video-card-title">{video.title}</h3>
        <span className={`video-card-status ${getStatusColor(video.status)}`}>
          {video.status}
        </span>
      </div>
      
      <div className="video-card-info">
        <p className="video-card-filename">{video.originalFilename}</p>
        <p className="video-card-meta">
          Size: {formatFileSize(video.fileSize)}
          {video.duration && ` • Duration: ${Math.round(video.duration)}s`}
        </p>
        {video.sensitivityScore !== null && (
          <p className="video-card-score">
            Sensitivity Score: {video.sensitivityScore}/100
          </p>
        )}
        <p className="video-card-date">Uploaded: {formatDate(video.createdAt)}</p>
      </div>

      {video.status === 'processing' && (
        <div className="video-card-progress">
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${video.processingProgress}%` }}
            />
          </div>
          <span className="progress-text">{video.processingProgress}%</span>
        </div>
      )}

      <div className="video-card-actions">
        {video.status === 'safe' || video.status === 'flagged' ? (
          <Link to={`/player/${video.id}`} className="btn btn-primary">
            Watch
          </Link>
        ) : (
          <span className="btn btn-disabled">Not Ready</span>
        )}
        <button 
          onClick={() => onDelete(video.id)} 
          className="btn btn-danger"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default VideoCard;

