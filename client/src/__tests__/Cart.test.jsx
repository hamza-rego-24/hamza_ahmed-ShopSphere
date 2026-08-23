import '@testing-library/jest-dom';
import { render, screen, waitFor } from '../test/test-utils';
import userEvent from '@testing-library/user-event';
import Cart from '../Cart';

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

const { useQuery, useMutation, useQueryClient } = jest.requireMock('@tanstack/react-query');

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
  default: { success: jest.fn(), error: jest.fn() },
}));

describe('Cart Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    useQueryClient.mockReturnValue({
      invalidateQueries: jest.fn(),
      cancelQueries: jest.fn(),
      getQueryData: jest.fn(),
      setQueryData: jest.fn(),
    });
  });

  it('should render loading spinner when cart data is loading', () => {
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

    render(<Cart />);

    // Should show spinner
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('should render empty cart message when no items', () => {
    useQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<Cart />);

    expect(screen.getByText(/Your cart is empty/i)).toBeInTheDocument();
  });

  it('should render cart items with prices', async () => {
    const mockCartData = [
      { id: 1, name: 'Wireless Headphones', quantity: 2, price: 29.99, productId: 1, image: null },
      { id: 2, name: 'Cotton T-Shirt', quantity: 1, price: 19.99, productId: 2, image: null },
    ];

    useQuery.mockReturnValue({
      data: mockCartData,
      isLoading: false,
      isError: false,
      error: null,
    });

    const mockMutate = jest.fn();
    useMutation.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    });

    render(<Cart />, {
      cartValue: {
        subTotalCost: 79.97,
        setSubTotalCost: jest.fn(),
      },
    });

    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByText('Cotton T-Shirt')).toBeInTheDocument();
    expect(screen.getByText('$29.99')).toBeInTheDocument();
    expect(screen.getByText('$19.99')).toBeInTheDocument();

    // Order summary should be visible
    expect(screen.getByText(/Order Summary/i)).toBeInTheDocument();
  });

  it('should call addQuantity mutation when + button is clicked', async () => {
    const mockCartData = [
      { id: 1, name: 'Wireless Headphones', quantity: 1, price: 29.99, productId: 1, image: null },
    ];

    useQuery.mockReturnValue({
      data: mockCartData,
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
    render(<Cart />, {
      cartValue: {
        subTotalCost: 29.99,
        setSubTotalCost: jest.fn(),
      },
    });

    // Find all add buttons and click the first one
    const addButtons = screen.getAllByText('add');
    await user.click(addButtons[0]);

    expect(mockMutate).toHaveBeenCalledWith({
      cartItemId: 1,
      quantity: 1,
    });
  });

  it('should call deleteItem mutation when remove button is clicked', async () => {
    const mockCartData = [
      { id: 1, name: 'Wireless Headphones', quantity: 1, price: 29.99, productId: 1, image: null },
    ];

    useQuery.mockReturnValue({
      data: mockCartData,
      isLoading: false,
      isError: false,
      error: null,
    });

    let mutationCallback;
    const mockMutate = jest.fn((args) => {
      if (mutationCallback) mutationCallback(args);
    });

    useMutation.mockImplementation((options) => {
      mutationCallback = options.mutationFn;
      return { mutate: mockMutate, isPending: false };
    });

    const user = userEvent.setup();
    render(<Cart />, {
      cartValue: {
        subTotalCost: 29.99,
        setSubTotalCost: jest.fn(),
      },
    });

    const removeButtons = screen.getAllByText('Remove');
    await user.click(removeButtons[0]);

    expect(mockMutate).toHaveBeenCalledWith({
      cartItemId: 1,
    });
  });

  it('should display order summary with correct totals', () => {
    const mockCartData = [
      { id: 1, name: 'Wireless Headphones', quantity: 2, price: 29.99, productId: 1, image: null },
    ];

    useQuery.mockReturnValue({
      data: mockCartData,
      isLoading: false,
      isError: false,
      error: null,
    });

    useMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
    });

    render(<Cart />, {
      cartValue: {
        subTotalCost: 59.98,
        setSubTotalCost: jest.fn(),
      },
    });

    expect(screen.getByText('Subtotal')).toBeInTheDocument();
    expect(screen.getByText('$59.98')).toBeInTheDocument();
    expect(screen.getByText('Shipping')).toBeInTheDocument();
    expect(screen.getByText('$25.00')).toBeInTheDocument();
    expect(screen.getByText('Tax')).toBeInTheDocument();
    expect(screen.getAllByText(/Total/i).length).toBeGreaterThan(0);
  });
});
