import mongoSanitize from 'express-mongo-sanitize';

export const sanitizeMiddleware = () => {
  return mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ req, key }) => {
      console.warn(`[SECURITY WARNING] Mongo Injection attempt detected and sanitized in key: ${key}`);
    },
  });
};
