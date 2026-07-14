const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const logger = require('./utils/logger');
const routes = require('./routes');
const swaggerSpec = require('./config/swagger');
const { globalLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

/** Build and return the configured Express app (no listening here). */
function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security & parsing
  app.use(helmet());
  app.use(cors({ origin: config.security.corsOrigin }));
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(mongoSanitize());

  if (!config.isTest) {
    app.use(morgan('combined', { stream: logger.stream }));
  }

  app.use(config.apiPrefix, globalLimiter);

  // Swagger docs
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'API Docs' }));
  app.get('/docs.json', (_req, res) => res.json(swaggerSpec));

  // Root
  app.get('/', (_req, res) =>
    res.json({
      success: true,
      message: 'Asset Management & Payroll API',
      docs: '/docs',
      health: `${config.apiPrefix}/health`,
    })
  );

  // Mount API
  app.use(config.apiPrefix, routes);

  // 404 + error handling (must be last)
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
