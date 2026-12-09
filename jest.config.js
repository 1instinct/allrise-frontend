module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/lib", "<rootDir>/styles", "<rootDir>/components"],
  testMatch: ["**/*.test.ts", "**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  transform: { "^.+\\.(ts|tsx|js|jsx)$": "babel-jest" },
  moduleNameMapper: {
    "^@components/(.*)$": "<rootDir>/components/$1",
    "^@config/(.*)$": "<rootDir>/config/$1",
    "^@hooks/(.*)$": "<rootDir>/hooks/$1",
    "^@lib/(.*)$": "<rootDir>/lib/$1",
    "^@styles/(.*)$": "<rootDir>/styles/$1",
    "^@utilities/(.*)$": "<rootDir>/utilities/$1"
  }
};
