// In this file, we'll implement functions to connect, clear and disconnect our inmemory database just like we'll do for our e2e test but tailored for server side rendering

import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

let mongoServer: MongoMemoryServer;
let isConnected = false;

// Cache the connection, figure out if the user has connected before, then we'll simply use the connection we have before.

export async function connectDB(): Promise<void> {
  if (isConnected) return;

  try {
    // Create the mongo server and set it to the global variable
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri, { dbName: "testDB" });

    if (global.mongoose) {
      global.mongoose.conn = mongoose;
      global.mongoose.promise = Promise.resolve(mongoose);
    }

    isConnected = true;
  } catch (e) {
    console.error("Failed to connect to integration DB: ", e);
    throw e;
  }
}

export async function disconnectDB(): Promise<void> {
  if (!isConnected) {
    throw new Error("Database not connected");
  }

  try {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();

    if (mongoServer) {
      await mongoServer.stop();
    }

    if (global.mongoose) {
      global.mongoose.conn = null;
      global.mongoose.promise = null;
    }

    isConnected = false;
  } catch (e) {
    console.error("Failed to disconnect from integration DB: ", e);
    throw e;
  }
}

export async function clearDB(): Promise<void> {
  if (!isConnected) return;

  try {
    await mongoose.connection.dropDatabase();
  } catch (e) {
    console.error("Failed to clear the integration DB: ", e);
    throw e;
  }
}

export function isDBConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}
