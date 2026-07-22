const getTimestamp = () => new Date().toISOString();

export const logger = {
  info: (message, meta = '') => {
    console.log(`[INFO] [${getTimestamp()}] ${message}`, meta ? JSON.stringify(meta) : '');
  },
  warn: (message, meta = '') => {
    console.warn(`[WARN] [${getTimestamp()}] ${message}`, meta ? JSON.stringify(meta) : '');
  },
  error: (message, meta = '') => {
    console.error(`[ERROR] [${getTimestamp()}] ${message}`, meta ? JSON.stringify(meta) : '');
  },
  debug: (message, meta = '') => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[DEBUG] [${getTimestamp()}] ${message}`, meta ? JSON.stringify(meta) : '');
    }
  },
};
