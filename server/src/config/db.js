const mongoose = require('mongoose');

async function connectDB(uri) {
  const targetUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nirappu';
  mongoose.set('strictQuery', true);
  await mongoose.connect(targetUri);
  return mongoose.connection;
}

module.exports = { connectDB };

