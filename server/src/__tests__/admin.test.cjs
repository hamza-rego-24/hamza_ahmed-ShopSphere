jest.mock('../generated/prisma/client.js', () => {
  const prismaMock = require('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => prismaMock.default), default: prismaMock.default };
}, { virtual: true });

jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: jest.fn(() => ({})),
}));

// Mock upload middleware
jest.mock('../middleware/upload.js', () => ({
  default: {
    single: () => (req, res, next) => {
      req.file = { filename: 'test.jpg', originalname: 'test.jpg', mimetype: 'image/jpeg', size: 1024, path: 'uploads/test.jpg' };
      next();
    },
  },
}));

const { default: prisma, mockUser, mockProduct, mockAdmin, resetPrismaMock } = require('./__mocks__/prisma.cjs');

let createProduct, getClientsNum, getProductsNum, getOrdersNum, getClientsAll, getProductsAll, getOrdersAll, deleteClients, deleteProducts, deleteOrders;

beforeAll(async () => {
  const mod = await import('../controllers/AdminCon.js');
  createProduct = mod.createProduct;
  getClientsNum = mod.getClientsNum;
  getProductsNum = mod.getProductsNum;
  getOrdersNum = mod.getOrdersNum;
  getClientsAll = mod.getClientsAll;
  getProductsAll = mod.getProductsAll;
  getOrdersAll = mod.getOrdersAll;
  deleteClients = mod.deleteClients;
  deleteProducts = mod.deleteProducts;
  deleteOrders = mod.deleteOrders;
});

describe('Admin Controller - createProduct', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { body: {}, session: {}, file: null };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should create a product without image (admin)', async () => {
    req.session.isAdmin = true;
    req.body = { name: 'New Product', price: '19.99', stock: '5', category: 'electronics', description: 'A great product' };
    prisma.product.create.mockResolvedValue({ id: 10, ...req.body, price: 19.99, stock: 5 });
    await createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ msg: 'Product added successfully' }));
  });

  it('should create a product with image', async () => {
    req.session.isAdmin = true;
    req.body = { name: 'Product With Image', price: '29.99', stock: '10', category: 'fashion', description: 'Nice product', subtitle: 'Cool' };
    req.file = { filename: 'img.jpg', originalname: 'img.jpg', mimetype: 'image/jpeg', size: 1024, path: 'uploads/img.jpg' };
    prisma.product.create.mockResolvedValue({ id: 11, name: 'Product With Image', price: 29.99, stock: 10, category: 'fashion', description: 'Nice product' });
    prisma.image.create.mockResolvedValue({ id: 1, filename: 'img.jpg', productId: 11 });
    await createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('should return 403 if not admin', async () => {
    req.session.isAdmin = false;
    await createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('should validate missing name', async () => {
    req.session.isAdmin = true;
    req.body = { price: '19.99', stock: '5', category: 'electronics', description: 'test' };
    await createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('should validate invalid category', async () => {
    req.session.isAdmin = true;
    req.body = { name: 'Test', price: '19.99', stock: '5', category: 'invalid', description: 'test' };
    await createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});

describe('Admin Controller - getClientsNum', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return clients count for admin', async () => {
    req.session.isAdmin = true;
    prisma.user.count.mockResolvedValue(5);
    await getClientsNum(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ count: 5, msg: 'clients count found' });
  });

  it('should return 403 for non-admin', async () => {
    req.session.isAdmin = false;
    await getClientsNum(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe('Admin Controller - getProductsNum', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return products count for admin', async () => {
    req.session.isAdmin = true;
    prisma.product.count.mockResolvedValue(10);
    await getProductsNum(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ count: 10, msg: 'products count found' });
  });
});

describe('Admin Controller - getOrdersNum', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return orders count for admin', async () => {
    req.session.isAdmin = true;
    prisma.order.count.mockResolvedValue(3);
    await getOrdersNum(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ count: 3, msg: 'orders count found' });
  });
});

describe('Admin Controller - getClientsAll', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {}, query: { page: '1', limit: '10' } };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return paginated clients for admin', async () => {
    req.session.isAdmin = true;
    const users = [
      { id: 1, name: 'User1', email: 'u1@test.com', createdAt: new Date() },
      { id: 2, name: 'User2', email: 'u2@test.com', createdAt: new Date() },
    ];
    prisma.user.count.mockResolvedValue(2);
    prisma.user.findMany.mockResolvedValue(users);
    await getClientsAll(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ users: expect.any(Array) }));
  });

  it('should return 403 for non-admin', async () => {
    req.session.isAdmin = false;
    await getClientsAll(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});

describe('Admin Controller - getProductsAll', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return all products for admin', async () => {
    req.session.isAdmin = true;
    prisma.product.findMany.mockResolvedValue([mockProduct]);
    await getProductsAll(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ products: expect.any(Array) }));
  });
});

describe('Admin Controller - deleteClients', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should delete a user (admin)', async () => {
    req.session.isAdmin = true;
    req.params.id = '1';
    prisma.user.delete.mockResolvedValue({ id: 1 });
    await deleteClients(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ msg: 'user deleted successfully' });
  });
});

describe('Admin Controller - deleteProducts', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should delete a product (admin)', async () => {
    req.session.isAdmin = true;
    req.params.id = '1';
    prisma.product.delete.mockResolvedValue({ id: 1 });
    await deleteProducts(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ msg: 'product deleted successfully' });
  });
});

describe('Admin Controller - deleteOrders', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { session: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should delete an order (admin)', async () => {
    req.session.isAdmin = true;
    req.params.id = '1';
    prisma.order.delete.mockResolvedValue({ id: 1 });
    await deleteOrders(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ msg: 'order deleted successfully' });
  });
});
