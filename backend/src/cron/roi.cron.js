import cron from 'node-cron';
import { envConfig } from '../config/env.config.js';
import { RoiCronService } from '../services/roiCron.service.js';
import { logger } from '../utils/logger.js';

export const initRoiCron = () => {
  const schedule = envConfig.cronSchedule || '0 0 * * *';

  logger.info(`[CRON INIT] Initializing Daily ROI Scheduler with schedule: "${schedule}"`);

  // Validate cron pattern
  if (!cron.validate(schedule)) {
    logger.error(`[CRON ERROR] Invalid cron schedule expression: "${schedule}"`);
    return;
  }

  cron.schedule(schedule, async () => {
    logger.info('[CRON TRIGGER] Midnight Daily ROI Cron triggered.');
    try {
      await RoiCronService.processDailyRoi();
    } catch (error) {
      logger.error(`[CRON TRIGGER ERROR] Daily ROI execution failed: ${error.message}`);
    }
  });

  logger.info('[CRON INIT] Daily ROI Scheduler running successfully.');
};
