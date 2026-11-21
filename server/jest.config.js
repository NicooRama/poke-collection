module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  modulePathIgnorePatterns: ['<rootDir>/dist/', '<rootDir>/*/__mocks__/'],
  setupFiles: ['<rootDir>/src/test/setup-env.ts'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setup-tests.ts'],
  moduleNameMapper: {
    // Auth0 de mentira: ver __mocks__/express-jwt.ts.
    '^express-jwt$': '<rootDir>/__mocks__/express-jwt.ts',
  },
  transform: {
    '^.+\.tsx?$': 'ts-jest',
    '^.+\.ts?$': 'ts-jest',
    '^.+\.js?$': 'ts-jest',
  },
  "transformIgnorePatterns": [
    "<rootDir>/node_modules/(?!pokedex-promise-v2|" +
    "p-map|" +
    "aggregate-error|" +
    "indent-string|)",
  ],
  testTimeout: 30000,
};
