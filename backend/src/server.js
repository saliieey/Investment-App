import app from './app.js';
import { connectDB } from './config/db.config.js';
import { envConfig } from './config/env.config.js';
import { initRoiCron } from './cron/roi.cron.js';
import { logger } from './utils/logger.js';

const startServer = async () => {
  try {
    // Connect to Database
    await connectDB();

    // Initialize Midnight Daily ROI Scheduler
    initRoiCron();

    const PORT = envConfig.port;
    const server = app.listen(PORT, () => {
      logger.info(`Server running in ${envConfig.nodeEnv} mode on port ${PORT}`);
    });

    // Handle Unhandled Rejections
    process.on('unhandledRejection', (err) => {
      logger.error(`UNHANDLED REJECTION! Shutting down... ${err.message}`);
      server.close(() => {
        process.exit(1);
      });
    });

    // Handle Uncaught Exceptions
    process.on('uncaughtException', (err) => {
      logger.error(`UNCAUGHT EXCEPTION! Shutting down... ${err.message}`);
      process.exit(1);
    });

  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
