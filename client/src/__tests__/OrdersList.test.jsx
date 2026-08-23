import '@testing-library/jest-dom';
import { render, screen } from '../test/test-utils';
import OrdersList from '../components/OrdersList';

// Mock React Query
jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQuery: jest.fn(),
}));

const { useQuery } = jest.requireMock('@tanstack/react-query');

// Mock orders context
jest.mock('../ordersContext', () => ({
  useOrders: () => ({
    page: 1,
    setPage: jest.fn(),
    addCount: jest.fn(),
  }),
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('OrdersList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render loading spinner when data is loading', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
    });

    const { container } = render(<OrdersList />);

    // Look for the spinner by class
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should render "No Orders Found" when no orders', () => {
    useQuery.mockReturnValue({
      data: [[], {}],
      isLoading: false,
      isError: false,
      error: null,
    });

    render(<OrdersList />);

    expect(screen.getByText(/No Orders Found/i)).toBeInTheDocument();
  });

  it('should render orders in a table when data is available', () => {
    const mockOrders = [
      [
        { id: 1, total: 59.98, productsCount: 2, date: '15/01/2024' },
        { id: 2, total: 129.99, productsCount: 3, date: '01/02/2024' },
      ],
      { totalCount: 2, totalPages: 1, currentPage: 1, hasNextPage: false, hasPrevPage: false },
    ];

    useQuery.mockReturnValue({
      data: mockOrders,
      isLoading: false,
      isError: false,
      error: null,
    });

    render(<OrdersList />);

    // Order IDs should be displayed with #LM- prefix
    expect(screen.getByText('#LM-1')).toBeInTheDocument();
    expect(screen.getByText('#LM-2')).toBeInTheDocument();

    // Totals should be displayed (with $ prefix)
    expect(screen.getByText('$59.98')).toBeInTheDocument();
    expect(screen.getByText('$129.99')).toBeInTheDocument();

    // Item counts
    expect(screen.getByText('2 items')).toBeInTheDocument();
    expect(screen.getByText('3 items')).toBeInTheDocument();
  });

  it('should render "No Orders Found" on API error', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: { response: { data: { message: 'Not authorized' } } },
    });

    render(<OrdersList />);

    expect(screen.getByText('No Orders Found')).toBeInTheDocument();
  });

  it('should render pagination info', () => {
    const mockOrders = [
      [
        { id: 1, total: 59.98, productsCount: 2, date: '15/01/2024' },
      ],
      { totalCount: 5, totalPages: 2, currentPage: 1, hasNextPage: true, hasPrevPage: false },
    ];

    useQuery.mockReturnValue({
      data: mockOrders,
      isLoading: false,
      isError: false,
      error: null,
    });

    render(<OrdersList />);

    expect(screen.getByText(/Showing 1 to 4 of 5 orders/i)).toBeInTheDocument();
  });
});
