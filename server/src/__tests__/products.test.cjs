jest.mock('../generated/prisma/client.js', () => {
  const prismaMock = require('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => prismaMock.default), default: prismaMock.default };
}, { virtual: true });

jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: jest.fn(() => ({})),
}));

const { default: prisma, mockProduct, resetPrismaMock } = require('./__mocks__/prisma.cjs');

let getProducts, getProduct, getRelatedProducts;

beforeAll(async () => {
  const mod = await import('../controllers/ProductCon.js');
  getProducts = mod.getProducts;
  getProduct = mod.getProduct;
  getRelatedProducts = mod.getRelatedProducts;
});

describe('Product Controller - getProducts', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { query: { categories: '', page: '1', limit: '10' } };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return paginated products with default params', async () => {
    prisma.product.findMany.mockResolvedValue([mockProduct]);
    prisma.product.count.mockResolvedValue(1);

    await getProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      products: expect.arrayContaining([expect.objectContaining({ id: mockProduct.id })]),
      meta: expect.objectContaining({ totalCount: 1, currentPage: 1 }),
    });
  });

  it('should handle empty results', async () => {
    prisma.product.findMany.mockResolvedValue([]);
    prisma.product.count.mockResolvedValue(0);

    await getProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      products: [],
      meta: expect.objectContaining({ totalCount: 0 }),
    });
  });

  it('should handle DB errors', async () => {
    prisma.product.findMany.mockRejectedValue(new Error('DB error'));

    await getProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('Product Controller - getProduct', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { query: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return a single product by id', async () => {
    req.query.id = '1';
    prisma.product.findUnique.mockResolvedValue(mockProduct);

    await getProduct(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ product: mockProduct });
    expect(prisma.product.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      include: { image: true },
    });
  });

  it('should return 404 if product not found', async () => {
    req.query.id = '999';
    prisma.product.findUnique.mockResolvedValue(null);

    await getProduct(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ msg: 'not found' });
  });

  it('should handle DB errors', async () => {
    req.query.id = '1';
    prisma.product.findUnique.mockRejectedValue(new Error('DB error'));

    await getProduct(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('Product Controller - getRelatedProducts', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { query: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return related products by category', async () => {
    req.query.category = 'electronics';
    req.query.id = '1';
    prisma.product.findMany.mockResolvedValue([mockProduct]);

    await getRelatedProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ products: expect.any(Array) });
  });

  it('should return 404 when no related products found', async () => {
    req.query.category = 'electronics';
    req.query.id = '1';
    prisma.product.findMany.mockResolvedValue([]);

    await getRelatedProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ msg: 'No Related Products Found' });
  });

  it('should handle errors', async () => {
    req.query.category = 'electronics';
    req.query.id = '1';
    prisma.product.findMany.mockRejectedValue(new Error('DB error'));

    await getRelatedProducts(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
