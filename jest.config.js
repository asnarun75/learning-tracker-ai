/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          module: "CommonJS",
          moduleResolution: "node",
          esModuleInterop: true,
          jsx: "react",
          skipLibCheck: true,
          strict: false,
        },
        // Skip type-checking for speed (same reason we need --transpile-only)
        diagnostics: false,
      },
    ],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testMatch: ["**/__tests__/**/*.test.ts"],
  setupFiles: ["<rootDir>/src/__tests__/setup.ts"],
  verbose: true,
  // Force Jest to exit after all tests finish rather than waiting for open
  // handles (e.g. lingering timers from mocked modules).
  forceExit: true,
};
