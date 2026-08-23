import '@testing-library/jest-dom';
import { render, screen, waitFor } from '../test/test-utils';
import userEvent from '@testing-library/user-event';
import SignUp from '../SignUp';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: { from: '/dashboard' } }),
}));

describe('SignUp Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('should render the sign up form', () => {
    render(<SignUp />);

    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/User Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign Up/i })).toBeInTheDocument();
  });

  it('should have a link to login page', () => {
    render(<SignUp />);

    const loginLink = screen.getByText(/Log in/i);
    expect(loginLink).toBeInTheDocument();
    expect(loginLink.closest('a')).toHaveAttribute('href', '/login');
  });

  it('should show loading state when auth is loading', () => {
    render(<SignUp />, {
      authValue: {
        user: null,
        loading: true,
        login: jest.fn(),
        logout: jest.fn(),
      },
    });

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('should render the brand name Luggie', () => {
    render(<SignUp />);
    expect(screen.getByText('Luggie')).toBeInTheDocument();
  });
});
