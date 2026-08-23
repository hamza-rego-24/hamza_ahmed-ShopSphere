// Use jest.unstable_mockModule for ESM compatibility
jest.unstable_mockModule('../generated/prisma/client.js', async () => {
  const mod = await import('./__mocks__/prisma.cjs');
  return { PrismaClient: jest.fn(() => mod.default), default: mod.default };
});

jest.unstable_mockModule('../utils/welcomeEmail.js', () => ({
  sendWelcomeEmail: jest.fn(() => Promise.resolve()),
}));

const { mockUser, resetPrismaMock } = require('./__mocks__/prisma.cjs');

let checkUser, searchUser, insertUser, prismaInstance;

beforeAll(async () => {
  const userCon = await import('../controllers/userCon.js');
  checkUser = userCon.checkUser;
  searchUser = userCon.searchUser;
  insertUser = userCon.insertUser;

  const prismaMock = await import('./__mocks__/prisma.cjs');
  prismaInstance = prismaMock.default;
});

describe('Auth Controller - checkUser (Login)', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { body: {}, session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should login successfully with valid credentials', async () => {
    req.body = { email: 'test@example.com', password: 'password123' };
    prismaInstance.user.findUnique.mockResolvedValue(mockUser);

    await checkUser(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      user: { name: mockUser.name, userId: mockUser.id, isAdmin: mockUser.isadmin },
    });
    expect(req.session.name).toBe(mockUser.name);
    expect(req.session.userId).toBe(mockUser.id);
  });

  it('should fail login with invalid password', async () => {
    req.body = { email: 'test@example.com', password: 'wrongpass' };
    prismaInstance.user.findUnique.mockResolvedValue(mockUser);

    await checkUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid email or password',
    });
  });

  it('should fail login with non-existent email', async () => {
    req.body = { email: 'nonexistent@example.com', password: 'password123' };
    prismaInstance.user.findUnique.mockResolvedValue(null);

    await checkUser(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('should handle server errors gracefully', async () => {
    req.body = { email: 'test@example.com', password: 'password123' };
    prismaInstance.user.findUnique.mockRejectedValue(new Error('DB error'));

    await checkUser(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      msg: 'something went wrong!',
      error: expect.any(Error),
    });
  });
});

describe('Auth Controller - searchUser (Profile)', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { session: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should return 401 if no userId in session', async () => {
    await searchUser(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ success: false, msg: 'Not authorized' });
  });

  it('should return user profile for valid session', async () => {
    req.session.userId = 1;
    prismaInstance.user.findUnique.mockResolvedValue(mockUser);

    await searchUser(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      user: { name: mockUser.name, userId: mockUser.id, isAdmin: mockUser.isadmin, email: mockUser.email },
    });
  });

  it('should return 401 if user not found in DB', async () => {
    req.session.userId = 999;
    prismaInstance.user.findUnique.mockResolvedValue(null);
    await searchUser(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('should handle DB errors', async () => {
    req.session.userId = 1;
    prismaInstance.user.findUnique.mockRejectedValue(new Error('DB error'));
    await searchUser(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('Auth Controller - insertUser (Sign Up)', () => {
  let req, res;

  beforeEach(() => {
    resetPrismaMock();
    req = { body: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  });

  it('should create a new user successfully', async () => {
    req.body = { name: 'New User', email: 'new@example.com', password: 'newpass123' };
    prismaInstance.user.create.mockResolvedValue({ id: 3, ...req.body });

    await insertUser(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ msg: 'user added successfully' });
    expect(prismaInstance.user.create).toHaveBeenCalledWith({
      data: { name: 'New User', email: 'new@example.com', password: 'newpass123' },
    });
  });

  it('should handle DB errors on signup', async () => {
    req.body = { name: 'New User', email: 'new@example.com', password: 'newpass123' };
    prismaInstance.user.create.mockRejectedValue(new Error('Duplicate email'));

    await insertUser(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});
