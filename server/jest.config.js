module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  modulePathIgnorePatterns: ['<rootDir>/dist/'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
    '^.+\\.ts?$': 'ts-jest',
    '^.+\\.js?$': 'ts-jest',
  },
  "transformIgnorePatterns": [
    "<rootDir>/node_modules/(?!pokedex-promise-v2|" +
    "p-map|" +
    "aggregate-error|" +
    "indent-string|)",
    // "<rootDir>/node_modules/(?!p-map)",
  ],
};
