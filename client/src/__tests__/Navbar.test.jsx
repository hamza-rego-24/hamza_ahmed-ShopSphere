import '@testing-library/jest-dom';
import { render, screen } from '../test/test-utils';
import userEvent from '@testing-library/user-event';
import Navbar from '../components/Navbar';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const mockNavigate = jest.fn();

describe('Navbar Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('should render the brand name Luggie', () => {
    render(<Navbar />);

    expect(screen.getByText('Luggie')).toBeInTheDocument();
  });

  it('should render navigation buttons', () => {
    render(<Navbar />);

    // Search, orders, profile buttons
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(4); // search, orders, profile, cart
  });

  it('should navigate to cart when cart button is clicked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const cartButton = screen.getByText('Cart');
    await user.click(cartButton);

    expect(mockNavigate).toHaveBeenCalledWith('/cart');
  });

  it('should navigate to search when search button is clicked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    // The search button contains the search icon
    const searchButton = screen.getByText('search').closest('button');
    await user.click(searchButton);

    expect(mockNavigate).toHaveBeenCalledWith('/search');
  });

  it('should navigate to orders when orders button is clicked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const ordersButton = screen.getByText('receipt_long').closest('button');
    await user.click(ordersButton);

    expect(mockNavigate).toHaveBeenCalledWith('/orders');
  });

  it('should navigate to profile when profile button is clicked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const profileButton = screen.getByText('person').closest('button');
    await user.click(profileButton);

    expect(mockNavigate).toHaveBeenCalledWith('/profile');
  });

  it('should navigate to dashboard when brand is clicked', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const brand = screen.getByText('Luggie');
    await user.click(brand);

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });
});
