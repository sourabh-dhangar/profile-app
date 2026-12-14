const mongoose = require('mongoose');
const config = require('./env');

let mongoMemoryServer = null;
let connectPromise = null;

/**
 * Idempotently drop legacy single-field unique indexes on User.mobile and ProfileLookup.hashedPhone
 * so multiple accounts/profiles can share the same mobile number safely.
 */
const ensureMultiPhoneIndexes = async (conn) => {
  try {
    const db = conn?.connection?.db || mongoose.connection.db;
    if (!db) return;

    const collections = await db.listCollections().toArray();
    const names = new Set(collections.map((c) => c.name));

    if (names.has('users')) {
      const userIndexes = await db.collection('users').indexes();
      const legacyMobileIdx = userIndexes.find(
        (idx) => idx.key && idx.key.mobile === 1 && idx.unique
      );
      if (legacyMobileIdx) {
        await db.collection('users').dropIndex(legacyMobileIdx.name);
        console.log(`🔄 Dropped legacy unique index ${legacyMobileIdx.name} on users`);
        const User = require('../models/User');
        await User.syncIndexes();
      }
    }

    if (names.has('profilelookups')) {
      const lookupIndexes = await db.collection('profilelookups').indexes();
      const legacyHashedIdx = lookupIndexes.find(
        (idx) => idx.key && idx.key.hashedPhone === 1 && Object.keys(idx.key).length === 1 && idx.unique
      );
      if (legacyHashedIdx) {
        await db.collection('profilelookups').dropIndex(legacyHashedIdx.name);
        console.log(`🔄 Dropped legacy unique index ${legacyHashedIdx.name} on profilelookups`);
      }
    }

    const ProfileLookup = require('../models/ProfileLookup');
    await ProfileLookup.syncIndexes();
  } catch (idxErr) {
    console.warn(`⚠️ Index migration check notice: ${idxErr.message}`);
  }
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      const conn = await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 10000,
        maxPoolSize: 10,
      });
      console.log(`✅ Connected to MongoDB at: ${config.mongoUri.replace(/:([^:@]+)@/, ':****@')}`);
      await ensureMultiPhoneIndexes(conn);
      return conn;
    } catch (error) {
      console.warn(`⚠️ Local MongoDB not reachable at ${config.mongoUri} (${error.message}).`);
      console.log(`🧠 Initializing in-memory MongoDB server (development mode)...`);

      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongoMemoryServer = await MongoMemoryServer.create();
        const inMemoryUri = mongoMemoryServer.getUri();

        const conn = await mongoose.connect(inMemoryUri);
        console.log(`✅ Connected to In-Memory MongoDB at: ${inMemoryUri}`);

        // Seed initial demo data
        try {
          const seedInMemory = require('../scripts/seedInMemory');
          await seedInMemory();
        } catch (seedErr) {
          console.warn(`Warning during initial seeding: ${seedErr.message}`);
        }

        await ensureMultiPhoneIndexes(conn);
        return conn;
      } catch (memErr) {
        console.error(`❌ Fatal: Failed to initialize in-memory MongoDB: ${memErr.message}`);
        process.exit(1);
      }
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
    console.log('🔌 MongoDB disconnected gracefully.');
  } catch (error) {
    console.error(`Error disconnecting MongoDB: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB, ensureMultiPhoneIndexes };
