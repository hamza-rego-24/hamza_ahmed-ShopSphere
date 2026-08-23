export default {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.mjs'],
  setupFiles: ['<rootDir>/src/__tests__/setup.mjs'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '../generated/prisma/client.js': '<rootDir>/src/__tests__/__mocks__/prisma.mjs',
    '@prisma/adapter-pg': '<rootDir>/src/__tests__/__mocks__/prisma-empty.mjs',
  },
  transform: {},
  verbose: true,
  roots: ['<rootDir>/src'],
};
