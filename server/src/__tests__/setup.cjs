// Mock logger
jest.mock('../middleware/logger.js', () => ({
  default: (req, res, next) => next(),
  logger: (req, res, next) => next(),
}));

// Mock upload middleware
jest.mock('../middleware/upload.js', () => ({
  default: {
    single: () => (req, res, next) => next(),
    array: () => (req, res, next) => next(),
    fields: () => (req, res, next) => next(),
    none: () => (req, res, next) => next(),
    any: () => (req, res, next) => next(),
  },
}));

// Mock welcome email
jest.mock('../utils/welcomeEmail.js', () => ({
  sendWelcomeEmail: jest.fn(() => Promise.resolve()),
}));

// Mock mongoose models - Review constructor returns an object with save()
const mockReviewInstance = {
  _id: 'review123',
  save: jest.fn().mockResolvedValue(true),
};

const mockReviewModel = jest.fn(() => ({
  ...mockReviewInstance,
  save: jest.fn().mockResolvedValue(true),
}));

mockReviewModel.find = jest.fn();
mockReviewModel.findOne = jest.fn();
mockReviewModel.findById = jest.fn();
mockReviewModel.findByIdAndDelete = jest.fn();
mockReviewModel.findByIdAndUpdate = jest.fn();
mockReviewModel.create = jest.fn();
mockReviewModel.countDocuments = jest.fn();
mockReviewModel.prototype = { save: jest.fn().mockResolvedValue(true) };

jest.mock('../models/Review.js', () => ({
  default: mockReviewModel,
}));
