require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const connectDB = require('./src/db/db');

const missing = ['MongodbURI', 'IMAGEKITPRIVATEKEY'].filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

// Loaded after dotenv, because the app reads its settings when it is created.
const app = require('./src/app');
const port = Number(process.env.PORT) || 3000;

connectDB()
  .then(() => {
    const server = app.listen(port, () => console.log(`Server is running on port ${port}`));
    const shutdown = () => {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref();
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  })
  .catch((error) => {
    console.error('Could not start:', error.message);
    process.exit(1);
  });
