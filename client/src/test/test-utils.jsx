import { render as rtlRender } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../Auth';
import { ToastContext } from '../ToastContext';
import { CartContext } from '../cartContext';

// Create a fresh QueryClient for each test
function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

// Default mock user
const defaultUser = {
  name: 'Test User',
  userId: 1,
  isAdmin: false,
  email: 'test@example.com',
};

// Default auth context value
function createDefaultAuthValue(overrides = {}) {
  return {
    user: defaultUser,
    loading: false,
    login: jest.fn(),
    logout: jest.fn(),
    ...overrides,
  };
}

// Default toast context value
function createDefaultToastValue() {
  return {
    toasts: [],
    addToast: jest.fn(),
    removeToast: jest.fn(),
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showInfo: jest.fn(),
  };
}

// Default cart context value
function createDefaultCartValue(overrides = {}) {
  return {
    subTotalCost: 0,
    setSubTotalCost: jest.fn(),
    ...overrides,
  };
}

function Wrapper({
  children,
  initialEntries = ['/'],
  authValue,
  toastValue,
  cartValue,
}) {
  const queryClient = createTestQueryClient();
  const authCtx = authValue || createDefaultAuthValue();
  const toastCtx = toastValue || createDefaultToastValue();
  const cartCtx = cartValue || createDefaultCartValue();

  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <AuthContext.Provider value={authCtx}>
          <ToastContext.Provider value={toastCtx}>
            <CartContext.Provider value={cartCtx}>
              {children}
            </CartContext.Provider>
          </ToastContext.Provider>
        </AuthContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

// Custom render that includes all providers
function render(ui, options = {}) {
  const {
    initialEntries,
    authValue,
    toastValue,
    cartValue,
    ...renderOptions
  } = options;

  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <Wrapper
        initialEntries={initialEntries}
        authValue={authValue}
        toastValue={toastValue}
        cartValue={cartValue}
      >
        {children}
      </Wrapper>
    ),
    ...renderOptions,
  });
}

// Re-export everything
export * from '@testing-library/react';
export { render, createTestQueryClient, createDefaultAuthValue, createDefaultToastValue, createDefaultCartValue, defaultUser };

