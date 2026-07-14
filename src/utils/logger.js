const winston = require('winston');

const isTest = process.env.NODE_ENV === 'test';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isTest ? 'error' : 'info'),
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ level, message, timestamp, stack }) => {
      return `${timestamp} [${level.toUpperCase()}] ${stack || message}`;
    })
  ),
  transports: [new winston.transports.Console({ silent: isTest })],
});

// Morgan streams HTTP logs through winston.
logger.stream = {
  write: (message) => logger.info(message.trim()),
};

module.exports = logger;
