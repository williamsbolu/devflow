import "@testing-library/jest-dom";
import { clearDB, connectDB, disconnectDB, isDBConnected } from "@/tests/config/db-integration";

// We mock the next auth check function which we used for auth validation in the server actions, so jest dosent load next auth avoiding errors
jest.mock("@/auth", () => ({
  auth: jest.fn(() => Promise.resolve({ user: null }))
}));

// before everything runs, await the connection to the database
beforeAll(async () => {
  await connectDB();
}, 30000);

// Before each test, clear the database to ensure each test runs in isolation
beforeEach(async () => {
  if (isDBConnected()) await clearDB();
}, 10000);

// after everything is done, after all test.
afterAll(async () => {
  await disconnectDB();
});

// After every single test
afterEach(async () => {
  await clearDB();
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
