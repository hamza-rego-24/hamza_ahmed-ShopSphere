jest.mock('../generated/prisma/client.js', () => {
  const prismaMock = require('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => prismaMock.default), default: prismaMock.default };
}, { virtual: true });

jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: jest.fn(() => ({})),
}));

const { default: prisma, resetPrismaMock } = require('./__mocks__/prisma.cjs');

let getOrders;

beforeAll(async () => {
  const mod = await import('../controllers/OrdersCon.js');
  getOrders = mod.getOrders;
});

describe('Orders Controller - getOrders', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { query: { page: '1', limit: '4' }, session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return paginated orders for a user', async () => {
    req.session.userId = 1;
    const mockOrders = [
      { id: 1, total: 59.98, createdAt: new Date('2024-01-15') },
      { id: 2, total: 29.99, createdAt: new Date('2024-02-20') },
    ];
    const mockOrderItems = [
      { orderId: 1, productId: 1 },
      { orderId: 1, productId: 2 },
      { orderId: 2, productId: 3 },
    ];

    prisma.order.count.mockResolvedValue(2);
    prisma.order.findMany.mockResolvedValue(mockOrders);
    prisma.orderItem.findMany.mockResolvedValue(mockOrderItems);

    await getOrders(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        orders: expect.arrayContaining([
          expect.objectContaining({ id: 1, productsCount: 2 }),
          expect.objectContaining({ id: 2, productsCount: 1 }),
        ]),
        meta: expect.objectContaining({ totalCount: 2, currentPage: 1 }),
      })
    );
  });

  it('should return 404 if no orders found', async () => {
    req.session.userId = 1;
    prisma.order.count.mockResolvedValue(0);
    prisma.order.findMany.mockResolvedValue([]);

    await getOrders(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ msg: 'no orders found' });
  });

  it('should handle DB errors gracefully', async () => {
    req.session.userId = 1;
    prisma.order.count.mockRejectedValue(new Error('DB error'));

    await getOrders(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
