const request = require('supertest');

// Mock logger
jest.mock('../middleware/logger.js', () => ({
  default: (req, res, next) => next(),
}));

// Mock upload
jest.mock('../middleware/upload.js', () => ({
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
  },
}));

// Mock welcome email
jest.mock('../utils/welcomeEmail.js', () => ({
  sendWelcomeEmail: jest.fn(() => Promise.resolve()),
}));

// Mock Prisma
jest.mock('../generated/prisma/client.js', () => {
  const prismaMock = require('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => prismaMock.default), default: prismaMock.default };
}, { virtual: true });

// Also mock @prisma/adapter-pg
jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: jest.fn(() => ({})),
}));

// Mock mongoose Review model
jest.mock('../models/Review.js', () => {
  const mockReviewSave = jest.fn().mockResolvedValue(true);
  const mockReviewDoc = { _id: 'review1', save: mockReviewSave };
  const mockReviewModel = jest.fn(() => mockReviewDoc);
  mockReviewModel.findOne = jest.fn();
  mockReviewModel.find = jest.fn();
  return { default: mockReviewModel };
});

const { default: prisma, mockUser, mockProduct, resetPrismaMock } = require('./__mocks__/prisma.cjs');

let app;

beforeAll(async () => {
  // app.js is ESM (uses import.meta.url) so we need dynamic import
  const appModule = await import('../app.js');
  app = appModule.default;
});

describe('Integration Tests - Full API Flow', () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  describe('Authentication Flow', () => {
    it('POST /api/sign-up - should create a new user', async () => {
      prisma.user.create.mockResolvedValue({ id: 3, name: 'New User', email: 'new@test.com', password: 'password123' });

      const res = await request(app)
        .post('/api/sign-up')
        .send({ name: 'New User', email: 'new@test.com', password: 'password123' });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ msg: 'user added successfully' });
    });

    it('POST /api/login - should login successfully', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.name).toBe('Test User');
    });

    it('POST /api/login - should fail with wrong credentials', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ success: false, message: 'Invalid email or password' });
    });

    it('POST /api/login - should return 401 for non-existent user', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/login')
        .send({ email: 'nonexistent@test.com', password: 'password123' });

      expect(res.status).toBe(401);
    });
  });

  describe('Product Flow', () => {
    it('GET /api/products - should return paginated products', async () => {
      prisma.product.findMany.mockResolvedValue([mockProduct]);
      prisma.product.count.mockResolvedValue(1);

      const res = await request(app)
        .get('/api/products')
        .query({ page: 1, limit: 6, categories: '' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('products');
      expect(res.body).toHaveProperty('meta');
      expect(res.body.products).toHaveLength(1);
    });

    it('GET /api/product - should return a single product', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct);

      const res = await request(app)
        .get('/api/product')
        .query({ id: 1 });

      expect(res.status).toBe(200);
      expect(res.body.product).toHaveProperty('name', 'Test Product');
    });

    it('GET /api/product - should return 404 for missing product', async () => {
      prisma.product.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .get('/api/product')
        .query({ id: 999 });

      expect(res.status).toBe(404);
    });

    it('GET /api/related - should return related products', async () => {
      const relatedProduct = { ...mockProduct, id: 2, name: 'Related Product' };
      prisma.product.findMany.mockResolvedValue([relatedProduct]);

      const res = await request(app)
        .get('/api/related')
        .query({ category: 'electronics', id: 1 });

      expect(res.status).toBe(200);
      expect(res.body.products).toHaveLength(1);
    });
  });

  describe('Cart Flow', () => {
    it('POST /api/addToCart - should add item to cart', async () => {
      prisma.cart.findUnique.mockResolvedValue(null);
      prisma.cart.create.mockResolvedValue({ id: 1, userId: 1 });
      prisma.cartItem.upsert.mockResolvedValue({ id: 1, cartId: 1, productId: 1, quantity: 1 });

      // Login first to get session cookie
      prisma.user.findUnique.mockResolvedValue(mockUser);
      const loginRes = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'password123' });

      const cookies = loginRes.headers['set-cookie'];

      const res = await request(app)
        .post('/api/addToCart')
        .set('Cookie', cookies)
        .send({ productId: 1, quantity: 1 });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ msg: 'product added to the cart successfully' });
    });

    it('GET /api/cart - should get cart items', async () => {
      prisma.cart.findUnique.mockResolvedValue({
        id: 1,
        userId: 1,
        items: [
          { id: 1, cartId: 1, productId: 1, quantity: 2, product: { id: 1, name: 'Test Product', price: 29.99, image: null } },
        ],
      });

      prisma.user.findUnique.mockResolvedValue(mockUser);
      const loginRes = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'password123' });

      const cookies = loginRes.headers['set-cookie'];

      const res = await request(app)
        .get('/api/cart')
        .set('Cookie', cookies);

      expect(res.status).toBe(200);
      expect(res.body.products).toHaveLength(1);
    });

    it('PATCH /api/cart-add-quantity - should increment quantity', async () => {
      prisma.cartItem.update.mockResolvedValue({ id: 1, quantity: 3 });

      prisma.user.findUnique.mockResolvedValue(mockUser);
      const loginRes = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'password123' });

      const cookies = loginRes.headers['set-cookie'];

      const res = await request(app)
        .patch('/api/cart-add-quantity')
        .set('Cookie', cookies)
        .send({ cartItemId: 1 });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ msg: 'quantity added successfully' });
    });

    it('DELETE /api/delete-cartItem/:id - should delete cart item', async () => {
      prisma.cartItem.delete.mockResolvedValue({ id: 1 });

      prisma.user.findUnique.mockResolvedValue(mockUser);
      const loginRes = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'password123' });

      const cookies = loginRes.headers['set-cookie'];

      const res = await request(app)
        .delete('/api/delete-cartItem/1')
        .set('Cookie', cookies);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ msg: 'item deleted successfully' });
    });

    it('POST /api/cart-checkout - should checkout successfully', async () => {
      prisma.cart.findUnique.mockResolvedValue({
        items: [{ id: 1, quantity: 2, product: { id: 1, name: 'Test Product', price: 29.99 } }],
      });
      prisma.order.create.mockResolvedValue({ id: 1, userId: 1, total: 59.98 });
      prisma.orderItem.create.mockResolvedValue({ id: 1 });
      prisma.cart.delete.mockResolvedValue({ id: 1 });

      prisma.user.findUnique.mockResolvedValue(mockUser);
      const loginRes = await request(app)
        .post('/api/login')
        .send({ email: 'test@example.com', password: 'password123' });

      const cookies = loginRes.headers['set-cookie'];

      const res = await request(app)
        .post('/api/cart-checkout')
        .set('Cookie', cookies)
        .send({ totalCost: 59.98 });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('orderId');
    });
  });
});
