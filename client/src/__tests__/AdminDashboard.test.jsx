import '@testing-library/jest-dom';
import { render, screen } from '../test/test-utils';
import AdminDashboard from '../AdminDashboard';

// Mock React Query
jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQuery: jest.fn(),
}));

const { useQuery } = jest.requireMock('@tanstack/react-query');

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  Link: ({ children, to, className }) => <a href={to} className={className}>{children}</a>,
}));

describe('AdminDashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the admin overview heading', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
    });

    render(<AdminDashboard />);

    expect(screen.getByText(/Admin Overview/i)).toBeInTheDocument();
  });

  it('should render stat cards with correct labels', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
    });

    render(<AdminDashboard />);

    expect(screen.getByText(/Total Products/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Orders/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Clients/i)).toBeInTheDocument();
  });

  it('should display stat values when queries succeed', async () => {
    useQuery
      .mockReturnValueOnce({
        data: 15,
        isLoading: false,
        isError: false,
        error: null,
      })
      .mockReturnValueOnce({
        data: 42,
        isLoading: false,
        isError: false,
        error: null,
      })
      .mockReturnValueOnce({
        data: 128,
        isLoading: false,
        isError: false,
        error: null,
      });

    render(<AdminDashboard />);

    // Should show the stat numbers
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('128')).toBeInTheDocument();
  });

  it('should render the sidebar navigation', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<AdminDashboard />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('All Products')).toBeInTheDocument();
    expect(screen.getByText('All Orders')).toBeInTheDocument();
    expect(screen.getByText('All Users')).toBeInTheDocument();
  });

  it('should render Sales Performance section', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<AdminDashboard />);

    expect(screen.getByText(/Sales Performance/i)).toBeInTheDocument();
  });

  it('should render Inventory Status section', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<AdminDashboard />);

    expect(screen.getByText(/Inventory Status/i)).toBeInTheDocument();
  });

  it('should render the welcome back message', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<AdminDashboard />);

    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
  });
});
