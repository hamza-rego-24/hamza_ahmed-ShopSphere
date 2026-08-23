import '@testing-library/jest-dom';
import { render, screen } from '../test/test-utils';
import userEvent from '@testing-library/user-event';
import ProductDetails from '../ProductDetails';

// Mock React Query
jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(() => ({
    invalidateQueries: jest.fn(),
  })),
}));

const { useQuery, useMutation } = jest.requireMock('@tanstack/react-query');

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
  default: { success: jest.fn(), error: jest.fn() },
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  useParams: () => ({ id: '1' }),
}));

describe('ProductDetails Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render loading spinner when product is loading', () => {
    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: undefined, isLoading: true, isError: false, error: null };
      }
      return { data: [], isLoading: false };
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    const { container } = render(<ProductDetails />);

    // Check for spinner by class name
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should render product details when data is available', () => {
    const mockProduct = {
      id: 1,
      name: 'Wireless Headphones',
      price: 29.99,
      stock: 10,
      category: 'electronics',
      description: 'Premium wireless headphones with active noise cancellation.',
      subtitle: 'Best sound experience',
      image: { filename: 'headphones.jpg', path: 'uploads/headphones.jpg' },
    };

    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: mockProduct, isLoading: false, isError: false, error: null };
      }
      if (queryKey[0] === 'reviews') {
        return { data: [], isLoading: false };
      }
      return { data: [], isLoading: false };
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductDetails />);

    // Product name appears in both breadcrumb and h1 - use getAllByText then check count
    const nameElements = screen.getAllByText('Wireless Headphones');
    expect(nameElements.length).toBeGreaterThanOrEqual(1);

    expect(screen.getByText('$29.99')).toBeInTheDocument();
    expect(screen.getByText(/Premium wireless headphones/i)).toBeInTheDocument();
  });

  it('should show product category in the breadcrumb', () => {
    const mockProduct = {
      id: 1,
      name: 'Wireless Headphones',
      price: 29.99,
      stock: 10,
      category: 'electronics',
      description: 'A great product',
      subtitle: 'Best',
      image: null,
    };

    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: mockProduct, isLoading: false, isError: false, error: null };
      }
      if (queryKey[0] === 'reviews') {
        return { data: [], isLoading: false };
      }
      return { data: [], isLoading: false };
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductDetails />);

    expect(screen.getByText('electronics')).toBeInTheDocument();
    const nameElements = screen.getAllByText('Wireless Headphones');
    expect(nameElements.length).toBeGreaterThanOrEqual(1);
  });

  it('should render "Add to Cart" and "Buy It Now" buttons', () => {
    const mockProduct = {
      id: 1,
      name: 'Test Product',
      price: 29.99,
      stock: 10,
      category: 'electronics',
      description: 'Description',
      subtitle: 'Sub',
      image: null,
    };

    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: mockProduct, isLoading: false, isError: false, error: null };
      }
      if (queryKey[0] === 'reviews') {
        return { data: [], isLoading: false };
      }
      return { data: [], isLoading: false };
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductDetails />);

    expect(screen.getByText(/Add to Cart/i)).toBeInTheDocument();
    expect(screen.getByText(/Buy It Now/i)).toBeInTheDocument();
  });

  it('should call add to cart mutation when button is clicked', async () => {
    const mockProduct = {
      id: 1,
      name: 'Test Product',
      price: 29.99,
      stock: 10,
      category: 'electronics',
      description: 'Description',
      subtitle: 'Sub',
      image: null,
    };

    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: mockProduct, isLoading: false, isError: false, error: null };
      }
      if (queryKey[0] === 'reviews') {
        return { data: [], isLoading: false };
      }
      return { data: [], isLoading: false };
    });

    const mockMutate = jest.fn();
    useMutation.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    });

    const user = userEvent.setup();
    render(<ProductDetails />);

    const addToCartBtn = screen.getByText(/Add to Cart/i);
    await user.click(addToCartBtn);

    expect(mockMutate).toHaveBeenCalledWith({
      productId: 1,
      userId: 1,
      quantity: 1,
    });
  });

  it('should render customer reviews section', () => {
    const mockProduct = {
      id: 1,
      name: 'Test Product',
      price: 29.99,
      stock: 10,
      category: 'electronics',
      description: 'Description',
      subtitle: 'Sub',
      image: null,
    };

    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: mockProduct, isLoading: false, isError: false, error: null };
      }
      if (queryKey[0] === 'reviews') {
        return {
          data: [
            { _id: 'r1', productId: 1, userId: 1, userName: 'User1', rating: 5, comment: 'Excellent!', createdAt: '2024-01-01' },
            { _id: 'r2', productId: 1, userId: 2, userName: 'User2', rating: 4, comment: 'Very good', createdAt: '2024-01-15' },
          ],
          isLoading: false,
        };
      }
      return { data: [], isLoading: false };
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductDetails />);

    expect(screen.getByText(/Customer Reviews/i)).toBeInTheDocument();
    expect(screen.getByText('Excellent!')).toBeInTheDocument();
    expect(screen.getByText('Very good')).toBeInTheDocument();
    expect(screen.getByText('User1')).toBeInTheDocument();
    expect(screen.getByText('User2')).toBeInTheDocument();
  });

  it('should show "Complete the Look" section with related products', () => {
    const mockProduct = {
      id: 1,
      name: 'Test Product',
      price: 29.99,
      stock: 10,
      category: 'electronics',
      description: 'Description',
      subtitle: 'Sub',
      image: null,
    };

    useQuery.mockImplementation(({ queryKey }) => {
      if (queryKey[0] === 'product') {
        return { data: mockProduct, isLoading: false, isError: false, error: null };
      }
      if (queryKey[0] === 'reviews') {
        return { data: [], isLoading: false };
      }
      if (queryKey[0] === 'related') {
        return {
          data: [
            { id: 2, name: 'Bluetooth Speaker', price: 39.99, subtitle: 'Portable', image: null },
          ],
          isLoading: false,
        };
      }
      return { data: [], isLoading: false };
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<ProductDetails />);

    // The "Complete the Look" text is inside the reviews and related section
    const completeLookElements = screen.getAllByText(/Complete/i);
    expect(completeLookElements.length).toBeGreaterThanOrEqual(1);
  });
});
