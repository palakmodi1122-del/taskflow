const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

// Some ISPs/routers can't resolve MongoDB Atlas "mongodb+srv://" addresses
// (error: querySrv ECONNREFUSED). Use public DNS servers for those lookups.
dns.setServers(['8.8.8.8', '1.1.1.1']);

mongoose.set('strictQuery', true);

async function connectDB(uri = env.mongoUri) {
  await mongoose.connect(uri);
  if (!env.isTest) console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };