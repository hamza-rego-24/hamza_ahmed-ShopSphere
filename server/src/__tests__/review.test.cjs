jest.mock('../generated/prisma/client.js', () => {
  const prismaMock = require('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => prismaMock.default), default: prismaMock.default };
}, { virtual: true });

jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: jest.fn(() => ({})),
}));

// Mock mongoose Review model
const mockSave = jest.fn().mockResolvedValue(true);
const mockReviewDoc = {
  _id: 'review1',
  rating: 5,
  comment: 'Great product!',
  userId: 1,
  productId: 1,
  userName: 'Test User',
  createdAt: new Date(),
  save: mockSave,
};

jest.mock('../models/Review.js', () => {
  const mockReviewModel = jest.fn(() => mockReviewDoc);
  mockReviewModel.findOne = jest.fn();
  mockReviewModel.find = jest.fn();
  return { default: mockReviewModel };
});

const { mockReview } = require('./__mocks__/prisma.cjs');
const Review = require('../models/Review.js').default;

let addReview, getReviews;

beforeAll(async () => {
  const mod = await import('../controllers/ReviewCon.js');
  addReview = mod.addReview;
  getReviews = mod.getReviews;
});

describe('Review Controller - addReview', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { body: {}, session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should add a new review successfully', async () => {
    req.session = { userId: 1, name: 'Test User' };
    req.body = { productId: 1, rating: 5, comment: 'Great product!' };
    Review.findOne.mockResolvedValue(null);

    await addReview(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ msg: 'Review added successfully' }));
  });

  it('should return 401 if user is not logged in', async () => {
    req.session = {};
    req.body = { productId: 1, rating: 5, comment: 'Great!' };

    await addReview(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ msg: 'You must be logged in to leave a review' });
  });

  it('should return 400 if rating is out of range', async () => {
    req.session = { userId: 1, name: 'Test' };
    req.body = { productId: 1, rating: 6, comment: 'Great!' };

    await addReview(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Rating must be between 1 and 5' });
  });

  it('should update existing review', async () => {
    req.session = { userId: 1, name: 'Test User' };
    req.body = { productId: 1, rating: 4, comment: 'Updated review' };
    const existingReview = { ...mockReviewDoc, rating: 5, comment: 'Old', save: jest.fn().mockResolvedValue(true) };
    Review.findOne.mockResolvedValue(existingReview);

    await addReview(req, res);

    expect(existingReview.rating).toBe(4);
    expect(existingReview.comment).toBe('Updated review');
    expect(existingReview.save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe('Review Controller - getReviews', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return reviews for a product', async () => {
    req.params.productId = '1';
    Review.find.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([mockReview]),
      }),
    });

    await getReviews(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ reviews: expect.any(Array) });
  });

  it('should return 400 if productId is missing', async () => {
    req.params = {};

    await getReviews(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ msg: 'productId is required' });
  });
});
