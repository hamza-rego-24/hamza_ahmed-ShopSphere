module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.cjs'],
  setupFiles: ['<rootDir>/src/__tests__/setup.cjs'],
  transform: {
    '^.+\\.js$': 'babel-jest',
    '^.+\\.cjs$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$|@prisma)/)',
  ],
  verbose: true,
  roots: ['<rootDir>/src'],
};
