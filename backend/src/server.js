import dotenv from 'dotenv';
dotenv.config();

import { httpServer } from './app.js';
import { connectDB } from './config/db.js';

// Connect to MongoDB, then start server
connectDB().then(() => {
  // Start server
  const PORT = process.env.PORT || 5000;
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

