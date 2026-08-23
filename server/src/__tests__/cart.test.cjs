jest.mock('../generated/prisma/client.js', () => {
  const prismaMock = require('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => prismaMock.default), default: prismaMock.default };
}, { virtual: true });

jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: jest.fn(() => ({})),
}));

const { default: prisma, resetPrismaMock } = require('./__mocks__/prisma.cjs');

let getCart, addCart, addCartQuantity, subtractCartQuantity, deleteCartItem, checkout;

beforeAll(async () => {
  const mod = await import('../controllers/CartCon.js');
  getCart = mod.getCart;
  addCart = mod.addCart;
  addCartQuantity = mod.addCartQuantity;
  subtractCartQuantity = mod.subtractCartQuantity;
  deleteCartItem = mod.deleteCartItem;
  checkout = mod.checkout;
});

describe('Cart Controller - getCart', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return cart items for a valid user', async () => {
    req.session.userId = 1;
    const mockCartWithItems = {
      id: 1, userId: 1,
      items: [{ id: 1, cartId: 1, productId: 1, quantity: 2, product: { id: 1, name: 'Test Product', price: 29.99, image: { filename: 'test.jpg', path: 'uploads/test.jpg' } } }],
    };
    prisma.cart.findUnique.mockResolvedValue(mockCartWithItems);
    await getCart(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ products: expect.arrayContaining([expect.objectContaining({ id: 1, name: 'Test Product', quantity: 2, price: 29.99, productId: 1 })]) });
  });

  it('should return 404 when cart has no items', async () => {
    req.session.userId = 1;
    prisma.cart.findUnique.mockResolvedValue({ id: 1, userId: 1, items: [] });
    await getCart(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ msg: 'no products found' });
  });

  it('should handle DB errors gracefully', async () => {
    req.session.userId = 1;
    prisma.cart.findUnique.mockRejectedValue(new Error('DB error'));
    await getCart(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('Cart Controller - addCart', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { body: {}, session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should create a new cart and add item', async () => {
    req.session.userId = 1;
    req.body = { productId: 1, quantity: 1 };
    prisma.cart.findUnique.mockResolvedValue(null);
    prisma.cart.create.mockResolvedValue({ id: 1, userId: 1 });
    prisma.cartItem.upsert.mockResolvedValue({ id: 1, cartId: 1, productId: 1, quantity: 1 });
    await addCart(req, res);
    expect(prisma.cart.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ msg: 'product added to the cart successfully' });
  });

  it('should add item to existing cart', async () => {
    req.session.userId = 1;
    req.body = { productId: 1, quantity: 1 };
    prisma.cart.findUnique.mockResolvedValue({ id: 1, userId: 1 });
    prisma.cartItem.upsert.mockResolvedValue({ id: 1, cartId: 1, productId: 1, quantity: 2 });
    await addCart(req, res);
    expect(prisma.cart.create).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('should handle DB errors', async () => {
    req.session.userId = 1;
    req.body = { productId: 1, quantity: 1 };
    prisma.cart.findUnique.mockRejectedValue(new Error('DB error'));
    await addCart(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('Cart Controller - addCartQuantity', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { body: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should increment cart item quantity', async () => {
    req.body = { cartItemId: 1 };
    prisma.cartItem.update.mockResolvedValue({ id: 1, quantity: 3 });
    await addCartQuantity(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ msg: 'quantity added successfully' });
  });

  it('should handle DB errors', async () => {
    req.body = { cartItemId: 1 };
    prisma.cartItem.update.mockRejectedValue(new Error('DB error'));
    await addCartQuantity(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('Cart Controller - subtractCartQuantity', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { body: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should decrement cart item quantity', async () => {
    req.body = { cartItemId: 1 };
    prisma.cartItem.update.mockResolvedValue({ id: 1, quantity: 1 });
    await subtractCartQuantity(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ msg: 'quantity subtracted successfully' });
  });
});

describe('Cart Controller - deleteCartItem', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should delete a cart item', async () => {
    req.params.id = '1';
    prisma.cartItem.delete.mockResolvedValue({ id: 1 });
    await deleteCartItem(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ msg: 'item deleted successfully' });
  });
});

describe('Cart Controller - checkout', () => {
  let req, res;
  beforeEach(() => {
    resetPrismaMock();
    req = { body: {}, session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should create an order from cart items', async () => {
    req.session.userId = 1;
    req.body = { totalCost: 59.98 };
    prisma.cart.findUnique.mockResolvedValue({ items: [{ id: 1, quantity: 2, product: { id: 1, name: 'Test Product', price: 29.99 } }] });
    prisma.order.create.mockResolvedValue({ id: 1, userId: 1, total: 59.98 });
    prisma.orderItem.create.mockResolvedValue({ id: 1 });
    prisma.cart.delete.mockResolvedValue({ id: 1 });
    await checkout(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ msg: 'Order placed successfully', orderId: 1 });
  });

  it('should return 404 if cart is empty', async () => {
    req.session.userId = 1;
    req.body = { totalCost: 0 };
    prisma.cart.findUnique.mockResolvedValue({ items: [] });
    await checkout(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ msg: 'no products found' });
  });
});
