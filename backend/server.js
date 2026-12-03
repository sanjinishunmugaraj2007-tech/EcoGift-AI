const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

const startServer = async () => {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`EcoGift AI server running on port ${env.port} (${env.nodeEnv})`);
  });
};

startServer();
