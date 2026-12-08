const http = require('http');
const app = require('./app');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { initSocket } = require('./socket');

async function start() {
  await connectDB(env.mongoUri);

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(`[MEODA-17] API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[MEODA-17] ${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

start().catch((error) => {
  console.error('[MEODA-17] Failed to start:', error);
  process.exit(1);
});
