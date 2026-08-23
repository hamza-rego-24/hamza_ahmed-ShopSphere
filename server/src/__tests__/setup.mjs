import { jest } from '@jest/globals';

// Mock logger
jest.unstable_mockModule('../middleware/logger.js', () => ({
  default: (req, res, next) => next(),
  logger: (req, res, next) => next(),
}));

// Mock upload middleware
jest.unstable_mockModule('../middleware/upload.js', () => ({
  default: {
    single: () => (req, res, next) => {
      req.file = {
        filename: 'test-image.jpg',
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
        path: 'uploads/test-image.jpg',
      };
      next();
    },
    array: () => (req, res, next) => next(),
    fields: () => (req, res, next) => next(),
    none: () => (req, res, next) => next(),
    any: () => (req, res, next) => next(),
  },
}));

// Mock welcome email
jest.unstable_mockModule('../utils/welcomeEmail.js', () => ({
  sendWelcomeEmail: jest.fn(() => Promise.resolve()),
}));
