import '@testing-library/jest-dom';
import { render, screen, waitFor } from '../test/test-utils';
import userEvent from '@testing-library/user-event';
import Login from '../Login';

// Mock react-router-dom's useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: { from: '/dashboard' } }),
}));

describe('Login Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('should render the login form', () => {
    render(<Login />);

    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
  });

  it('should have a link to sign up page', () => {
    render(<Login />);

    const signUpLink = screen.getByText(/Create Account/i);
    expect(signUpLink).toBeInTheDocument();
    expect(signUpLink.closest('a')).toHaveAttribute('href', '/sign-up');
  });

  it('should call login function when form is submitted', async () => {
    const mockLogin = jest.fn();
    const user = userEvent.setup();

    render(<Login />, {
      authValue: {
        user: null,
        loading: false,
        login: mockLogin,
        logout: jest.fn(),
      },
    });

    await user.type(screen.getByLabelText(/Email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(mockLogin).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  it('should show loading state when auth is loading', () => {
    render(<Login />, {
      authValue: {
        user: null,
        loading: true,
        login: jest.fn(),
        logout: jest.fn(),
      },
    });

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('should navigate to dashboard if user is already logged in', () => {
    render(<Login />, {
      authValue: {
        user: { name: 'Test User', userId: 1, isAdmin: false },
        loading: false,
        login: jest.fn(),
        logout: jest.fn(),
      },
    });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
  });

  it('should render the brand name Luggie', () => {
    render(<Login />);

    expect(screen.getByText('Luggie')).toBeInTheDocument();
  });
});
