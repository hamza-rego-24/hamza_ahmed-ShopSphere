import { jest } from '@jest/globals';

export const mockUser = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
  isadmin: false,
  createdAt: new Date(),
};

export const mockAdmin = {
  id: 2,
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'adminpass',
  isadmin: true,
  createdAt: new Date(),
};

export const mockProduct = {
  id: 1,
  name: 'Test Product',
  price: 29.99,
  description: 'A test product description',
  subtitle: 'Test subtitle',
  stock: 10,
  category: 'electronics',
};

export const mockCart = {
  id: 1,
  userId: 1,
  items: [],
};

export const mockCartItem = {
  id: 1,
  cartId: 1,
  productId: 1,
  quantity: 2,
  product: { ...mockProduct, image: null },
};

export const mockReview = {
  id: 1,
  rating: 5,
  comment: 'Great product!',
  userId: 1,
  productId: 1,
  userName: 'Test User',
  createdAt: new Date(),
};

export const mockOrder = {
  id: 1,
  userId: 1,
  total: 59.98,
  createdAt: new Date(),
  items: [
    { id: 1, productId: 1, quantity: 2, price: 29.99, product: { ...mockProduct } },
  ],
};

const createMockPrisma = () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    product: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    cart: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    cartItem: {
      upsert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    order: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      delete: jest.fn(),
    },
    orderItem: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    image: {
      create: jest.fn(),
    },
    $disconnect: jest.fn(),
  };

  return mockPrisma;
};

const mockPrismaInstance = createMockPrisma();

export const resetPrismaMock = () => {
  const fresh = createMockPrisma();
  Object.assign(mockPrismaInstance, fresh);
};

export const prisma = mockPrismaInstance;

export default prisma;
