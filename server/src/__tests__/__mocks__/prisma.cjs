const mockUser = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
  isadmin: false,
  createdAt: new Date(),
};

const mockAdmin = {
  id: 2,
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'adminpass',
  isadmin: true,
  createdAt: new Date(),
};

const mockProduct = {
  id: 1,
  name: 'Test Product',
  price: 29.99,
  description: 'A test product description',
  subtitle: 'Test subtitle',
  stock: 10,
  category: 'electronics',
};

const mockCart = {
  id: 1,
  userId: 1,
  items: [],
};

const mockCartItem = {
  id: 1,
  cartId: 1,
  productId: 1,
  quantity: 2,
  product: Object.assign({}, mockProduct, { image: null }),
};

const mockReview = {
  id: 1,
  rating: 5,
  comment: 'Great product!',
  userId: 1,
  productId: 1,
  userName: 'Test User',
  createdAt: new Date(),
};

const mockOrder = {
  id: 1,
  userId: 1,
  total: 59.98,
  createdAt: new Date(),
  items: [
    {
      id: 1,
      productId: 1,
      quantity: 2,
      price: 29.99,
      product: Object.assign({}, mockProduct),
    },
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

const resetPrismaMock = () => {
  const fresh = createMockPrisma();
  Object.assign(mockPrismaInstance, fresh);
};

const prisma = mockPrismaInstance;

module.exports = {
  mockUser,
  mockAdmin,
  mockProduct,
  mockCart,
  mockCartItem,
  mockReview,
  mockOrder,
  resetPrismaMock,
  prisma,
  default: prisma,
  PrismaClient: jest.fn(() => prisma),
};
