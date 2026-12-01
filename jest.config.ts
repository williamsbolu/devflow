import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: "./"
});

// One that runs on the server side by defining test as gettags.server.test.ts
// one that runs on the client side questionform.client.test.ts

// Add any custom config to be passed to Jest
const config: Config = {
  projects: [
    {
      displayName: "client",
      testEnvironment: "jsdom",
      clearMocks: true, // clear mock everytime on the client side
      testMatch: [
        "**/tests/unit/**/*.+(test|spec).[jt]s?(x)", // e.g /test/unit/questionform.test.ts
        "**/tests/integration/**/*.client.+(test|spec).[jt]s?(x)", // e.g /test/integration/questionform.client.test.ts
        "**/*.client.+(test|spec).[jt]s?(x)" // e.g /components/questionform.client.test.ts
      ],
      transform: {
        "^.+\\.(js|jsx|ts|tsx)$": ["babel-jest", { presets: ["next/babel"] }]
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/$1"
      },
      setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"], // A place to list any files jest should run right after setting up the test enviroment, but before running your test files
      testPathIgnorePatterns: [".*\\.server\\.(test|spec)\\.[jt]s?(x)$"]
    },
    {
      displayName: "server",
      testEnvironment: "node",
      clearMocks: true,
      testMatch: ["**/tests/integration/**/*.server.+(test|spec).[jt]s?(x)", "**/*.server.+(test|spec).[jt]s?(x)"],
      testPathIgnorePatterns: [".*\\.client\\.(test|spec)\\.[jt]s?(x)$"],
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/$1"
      },
      setupFilesAfterEnv: ["<rootDir>/jest.server.setup.ts"],
      transform: {
        "^.+\\.(js|jsx|ts|tsx)$": ["babel-jest", { presets: ["next/babel"] }]
      }
    }
  ],
  coverageProvider: "v8",
  // testEnvironment: "jsdom", we no longerr need this here because we already set this for each project individually. How would jest know when to run test for each of the jest environment, client and server. so we have to tell it to match it based on the file names
  collectCoverage: true,
  coverageDirectory: "coverage",
  collectCoverageFrom: [
    "components/**/*.{js,jsx,ts,tsx}",
    "lib/**/*.{js,ts}",
    "!**/*.d.ts",
    "!**/node_modules/**",
    "!**/*.test.{js,jsx,ts,tsx}"
  ]
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config);
