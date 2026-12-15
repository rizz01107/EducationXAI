'use strict';

/**
 * Manual MongoDB connectivity check.
 * Usage: MONGO_URI=<your connection string> node backend/scripts/check-db.js
 * The connection string comes from the environment, never from source.
 */
require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('Set MONGO_URI in the environment (see backend/.env.example).');
    process.exit(1);
  }
  await mongoose.connect(uri);
  await mongoose.connection.db.admin().ping();
  console.log('MongoDB connection OK');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});
