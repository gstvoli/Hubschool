import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { logger } from './utils/logger.js';

const config = loadConfig();
const instance = createApp(config);

const server = instance.app.listen(config.port, config.host, () => {
  const totals = instance.content.getTotals();
  logger.info('server.listening', {
    host: config.host,
    port: config.port,
    tracksCount: totals.tracksCount,
    lessonsCount: totals.lessonsCount,
    exercisesCount: totals.exercisesCount,
    projectsCount: totals.projectsCount,
  });
});

function shutdown(signal: string) {
  logger.info('server.shutting_down', { signal });
  server.close(() => {
    instance.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
