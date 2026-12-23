const mongoose = require('mongoose');

async function connectDB() {
  await mongoose.connect(process.env.MongodbURI, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to MongoDB');
}

module.exports = connectDB;
