const createApp = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { connectDB, disconnectDB } = require('./config/database');

let server;

async function start() {
  await connectDB();
  const app = createApp();
  server = app.listen(config.port, () => {
    logger.info(`Server running in ${config.env} mode on port ${config.port}`);
    logger.info(`API docs available at http://localhost:${config.port}/docs`);
  });
}

/** Graceful shutdown so in-flight requests finish and the DB closes cleanly. */
async function shutdown(signal) {
  logger.warn(`${signal} received. Shutting down gracefully...`);
  if (server) server.close();
  await disconnectDB();
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason}`);
});
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

start().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
