import '@testing-library/jest-dom';
import { render, screen } from '../test/test-utils';
import userEvent from '@testing-library/user-event';
import ProductsList from '../components/ProductsList';

// Mock React Query
jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(() => ({
    invalidateQueries: jest.fn(),
    cancelQueries: jest.fn(),
    getQueryData: jest.fn(),
    setQueryData: jest.fn(),
  })),
}));

const { useQuery, useMutation } = jest.requireMock('@tanstack/react-query');

// Mock products context
jest.mock('../productsContext', () => ({
  useProd: () => ({
    page: 1,
    setPage: jest.fn(),
    addCount: jest.fn(),
  }),
}));

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
  default: { success: jest.fn(), error: jest.fn() },
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('ProductsList Component', () => {
  const defaultProps = {
    optionA: true,
    optionB: false,
    optionC: false,
    optionD: false,
    searchTerm: '',
    sortBy: 'price',
    sortOrder: 'asc',
  };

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

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    const { container } = render(<ProductsList {...defaultProps} />);

    // Check for spinner element
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should render products when data is available', () => {
    const mockData = [
      [
        { id: 1, name: 'Product 1', price: 29.99, category: 'electronics', stock: 10, image: null },
        { id: 2, name: 'Product 2', price: 49.99, category: 'fashion', stock: 5, image: { filename: 'img.jpg', path: 'uploads/img.jpg' } },
      ],
      { totalCount: 2, totalPages: 1, currentPage: 1, hasNextPage: false, hasPrevPage: false },
    ];

    useQuery.mockReturnValue({
      data: mockData,
      isLoading: false,
      isError: false,
      error: null,
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductsList {...defaultProps} />);

    expect(screen.getByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 2')).toBeInTheDocument();
  });

  it('should show "No Products Found" when products array is empty', () => {
    useQuery.mockReturnValue({
      data: [[], {}],
      isLoading: false,
      isError: false,
      error: null,
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductsList {...defaultProps} />);

    expect(screen.getByText(/No Products Found/i)).toBeInTheDocument();
  });

  it('should render pagination when there are multiple pages', () => {
    const mockData = [
      [
        { id: 1, name: 'Product 1', price: 29.99, category: 'electronics', stock: 10, image: null },
      ],
      { totalCount: 10, totalPages: 2, currentPage: 1, hasNextPage: true, hasPrevPage: false },
    ];

    useQuery.mockReturnValue({
      data: mockData,
      isLoading: false,
      isError: false,
      error: null,
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductsList {...defaultProps} />);

    expect(screen.getByText(/Page 1 of 2/i)).toBeInTheDocument();
  });

  it('should call addToCart mutation when cart button is clicked', async () => {
    const mockData = [
      [
        { id: 1, name: 'Product 1', price: 29.99, category: 'electronics', stock: 10, image: null },
      ],
      { totalCount: 1, totalPages: 1, currentPage: 1, hasNextPage: false, hasPrevPage: false },
    ];

    useQuery.mockReturnValue({
      data: mockData,
      isLoading: false,
      isError: false,
      error: null,
    });

    const mockMutate = jest.fn();
    useMutation.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    });

    const user = userEvent.setup();
    render(<ProductsList {...defaultProps} />);

    // Find the add to cart button (it contains the material icon)
    const cartButtons = screen.getAllByText('add_shopping_cart');
    await user.click(cartButtons[0]);

    expect(mockMutate).toHaveBeenCalledWith({
      productId: 1,
      userId: 1,
      quantity: 1,
    });
  });

  it('should show "No Products Found" on API error (same as empty)', () => {
    useQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: { response: { data: { message: 'Server error' } } },
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductsList {...defaultProps} />);

    // When error occurs and no products, component shows "No Products Found"
    expect(screen.getByText(/No Products Found/i)).toBeInTheDocument();
  });
});
