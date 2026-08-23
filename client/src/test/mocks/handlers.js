import { http, HttpResponse } from 'msw';

const API_BASE = 'http://localhost:3000/api';

export const handlers = [
  // ==================== AUTH ====================
  http.post(`${API_BASE}/login`, async ({ request }) => {
    const body = await request.json();
    const { email, password } = body;

    if (email === 'test@example.com' && password === 'password123') {
      return HttpResponse.json(
        { user: { name: 'Test User', userId: 1, isAdmin: false, email: 'test@example.com' } },
        { status: 200 }
      );
    }

    return HttpResponse.json(
      { success: false, message: 'Invalid email or password' },
      { status: 401 }
    );
  }),

  http.post(`${API_BASE}/sign-up`, async ({ request }) => {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return HttpResponse.json({ msg: 'All fields are required' }, { status: 400 });
    }

    return HttpResponse.json({ msg: 'user added successfully' }, { status: 201 });
  }),

  http.get(`${API_BASE}/profile`, () => {
    return HttpResponse.json(
      { user: { name: 'Test User', userId: 1, isAdmin: false, email: 'test@example.com' } },
      { status: 200 }
    );
  }),

  http.post(`${API_BASE}/logout`, () => {
    return HttpResponse.json({ msg: 'Logged out successfully' }, { status: 200 });
  }),

  http.post(`${API_BASE}/reset-password`, async ({ request }) => {
    const body = await request.json();
    const { newPassword } = body;

    if (!newPassword || newPassword.length < 6) {
      return HttpResponse.json({ msg: 'New password must be at least 6 characters' }, { status: 400 });
    }

    return HttpResponse.json({ msg: 'Password reset successfully' }, { status: 200 });
  }),

  // ==================== PRODUCTS ====================
  http.get(`${API_BASE}/products`, ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '6');

    const products = [
      {
        id: 1, name: 'Wireless Headphones', price: 29.99, stock: 10, category: 'electronics',
        description: 'Premium wireless headphones', subtitle: 'Best sound',
        image: { filename: 'headphones.jpg', path: 'uploads/headphones.jpg' },
      },
      {
        id: 2, name: 'Cotton T-Shirt', price: 19.99, stock: 50, category: 'fashion',
        description: 'Soft cotton t-shirt', subtitle: 'Comfort fit',
        image: { filename: 'tshirt.jpg', path: 'uploads/tshirt.jpg' },
      },
      {
        id: 3, name: 'Desk Lamp', price: 49.99, stock: 20, category: 'home',
        description: 'Modern desk lamp', subtitle: 'LED',
        image: null,
      },
    ];

    return HttpResponse.json({
      products,
      meta: {
        totalCount: products.length,
        totalPages: Math.ceil(products.length / limit),
        currentPage: page,
        hasNextPage: page * limit < products.length,
        hasPrevPage: page > 1,
      },
    });
  }),

  http.get(`${API_BASE}/product`, ({ request }) => {
    const url = new URL(request.url);
    const id = parseInt(url.searchParams.get('id') || '0');

    if (id === 1) {
      return HttpResponse.json({
        product: {
          id: 1, name: 'Wireless Headphones', price: 29.99, stock: 10, category: 'electronics',
          description: 'Premium wireless headphones with active noise cancellation.',
          subtitle: 'Best sound experience',
          image: { filename: 'headphones.jpg', path: 'uploads/headphones.jpg' },
        },
      });
    }

    return HttpResponse.json({ msg: 'product not found' }, { status: 404 });
  }),

  http.get(`${API_BASE}/related`, ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');

    if (category === 'electronics') {
      return HttpResponse.json({
        products: [
          { id: 2, name: 'Bluetooth Speaker', price: 39.99, subtitle: 'Portable', image: null },
          { id: 3, name: 'USB-C Hub', price: 24.99, subtitle: '7-in-1', image: null },
        ],
      });
    }

    return HttpResponse.json({ products: [] });
  }),

  // ==================== CART ====================
  http.get(`${API_BASE}/cart`, () => {
    return HttpResponse.json({
      products: [
        { id: 1, name: 'Wireless Headphones', quantity: 2, price: 29.99, productId: 1, image: null },
        { id: 2, name: 'Cotton T-Shirt', quantity: 1, price: 19.99, productId: 2, image: null },
      ],
    });
  }),

  http.post(`${API_BASE}/addToCart`, async ({ request }) => {
    const body = await request.json();
    if (!body.productId || !body.quantity) {
      return HttpResponse.json({ msg: 'Invalid request' }, { status: 400 });
    }
    return HttpResponse.json({ msg: 'product added to the cart successfully' }, { status: 201 });
  }),

  http.patch(`${API_BASE}/cart-add-quantity`, async ({ request }) => {
    const body = await request.json();
    if (!body.cartItemId) {
      return HttpResponse.json({ msg: 'Invalid request' }, { status: 400 });
    }
    return HttpResponse.json({ msg: 'quantity added successfully' }, { status: 200 });
  }),

  http.patch(`${API_BASE}/cart-sub-quantity`, async ({ request }) => {
    const body = await request.json();
    if (!body.cartItemId) {
      return HttpResponse.json({ msg: 'Invalid request' }, { status: 400 });
    }
    return HttpResponse.json({ msg: 'quantity subtracted successfully' }, { status: 200 });
  }),

  http.delete(`${API_BASE}/delete-cartItem/:id`, ({ params }) => {
    return HttpResponse.json({ msg: 'item deleted successfully' }, { status: 200 });
  }),

  http.post(`${API_BASE}/cart-checkout`, () => {
    return HttpResponse.json({ msg: 'Order placed successfully', orderId: 1 }, { status: 201 });
  }),

  // ==================== ORDERS ====================
  http.get(`${API_BASE}/orders`, ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '4');

    const orders = [
      { id: 1, total: 59.98, productsCount: 2, date: '15/01/2024' },
      { id: 2, total: 129.99, productsCount: 3, date: '01/02/2024' },
    ];

    return HttpResponse.json({
      orders,
      meta: {
        totalCount: orders.length,
        totalPages: Math.ceil(orders.length / limit),
        currentPage: page,
        hasNextPage: page * limit < orders.length,
        hasPrevPage: page > 1,
      },
    });
  }),

  // ==================== ADMIN ====================
  http.get(`${API_BASE}/products-num`, () => {
    return HttpResponse.json({ count: 15, msg: 'products count found' });
  }),

  http.get(`${API_BASE}/orders-num`, () => {
    return HttpResponse.json({ count: 42, msg: 'orders count found' });
  }),

  http.get(`${API_BASE}/clients-num`, () => {
    return HttpResponse.json({ count: 128, msg: 'clients count found' });
  }),

  http.get(`${API_BASE}/products-all`, () => {
    return HttpResponse.json({
      products: [
        { id: 1, name: 'Product 1', price: 29.99, stock: 10, category: 'electronics', image: null },
        { id: 2, name: 'Product 2', price: 49.99, stock: 5, category: 'fashion', image: { filename: 'img.jpg', path: 'uploads/img.jpg' } },
      ],
      msg: 'products found',
    });
  }),

  http.get(`${API_BASE}/clients-all`, ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');

    const users = [
      { id: 1, name: 'Alice', email: 'alice@test.com', createdAt: '01/01/2024' },
      { id: 2, name: 'Bob', email: 'bob@test.com', createdAt: '15/01/2024' },
    ];

    return HttpResponse.json({
      users,
      meta: {
        totalCount: users.length,
        totalPages: Math.ceil(users.length / limit),
        currentPage: page,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  }),

  http.get(`${API_BASE}/orders-all`, ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');

    const orders = [
      { id: 1, total: 59.98, userName: 'Alice', date: '15/01/2024' },
      { id: 2, total: 129.99, userName: 'Bob', date: '01/02/2024' },
    ];

    return HttpResponse.json({
      orders,
      meta: {
        totalCount: orders.length,
        totalPages: 1,
        currentPage: page,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  }),

  http.delete(`${API_BASE}/clients-delete/:id`, () => {
    return HttpResponse.json({ msg: 'user deleted successfully' });
  }),

  http.delete(`${API_BASE}/products-delete/:id`, () => {
    return HttpResponse.json({ msg: 'product deleted successfully' });
  }),

  http.delete(`${API_BASE}/orders-delete/:id`, () => {
    return HttpResponse.json({ msg: 'order deleted successfully' });
  }),

  http.post(`${API_BASE}/products-add`, () => {
    return HttpResponse.json({ msg: 'Product added successfully', product: { id: 10 } }, { status: 201 });
  }),

  // ==================== REVIEWS ====================
  http.get(`${API_BASE}/reviews/:productId`, ({ params }) => {
    const productId = parseInt(params.productId);

    if (productId === 1) {
      return HttpResponse.json({
        reviews: [
          { _id: 'r1', productId: 1, userId: 1, userName: 'User1', rating: 5, comment: 'Excellent!', createdAt: '2024-01-01' },
          { _id: 'r2', productId: 1, userId: 2, userName: 'User2', rating: 4, comment: 'Very good', createdAt: '2024-01-15' },
        ],
      });
    }

    return HttpResponse.json({ reviews: [] });
  }),

  http.post(`${API_BASE}/reviews`, async ({ request }) => {
    const body = await request.json();
    if (!body.productId || !body.rating || !body.comment) {
      return HttpResponse.json({ msg: 'productId, rating, and comment are required' }, { status: 400 });
    }
    if (body.rating < 1 || body.rating > 5) {
      return HttpResponse.json({ msg: 'Rating must be between 1 and 5' }, { status: 400 });
    }
    return HttpResponse.json({ msg: 'Review added successfully' }, { status: 201 });
  }),
];

