import "@testing-library/jest-dom";
import { clearDB, connectDB, disconnectDB, isDBConnected } from "@/tests/config/db-integration";

// before everything runs, await the connection to the database
beforeAll(async () => {
  await connectDB();
}, 30000);

// Before each test, clear the database to ensure each test runs in isolation
beforeEach(async () => {
  if (isDBConnected()) await clearDB();
}, 10000);

// after everything is done
afterAll(async () => {
  await disconnectDB();
});

process.on("SIGINT", async () => {
  // SIGINT means an interuption requested by the user
  await disconnectDB();
  process.exit(0);
});
process.on("SIGTERM", async () => {
  await disconnectDB();
  process.exit(0);
});

// This setup ensures that every server side test runs in a fresh isolated database enviroment, and we never touch our real data.
