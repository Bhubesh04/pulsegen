import '../styles/progressbar.css';

const ProgressBar = ({ progress, status }) => {
  return (
    <div className="progress-container">
      <div className="progress-header">
        <span className="progress-label">Processing: {status}</span>
        <span className="progress-percentage">{progress}%</span>
      </div>
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;

