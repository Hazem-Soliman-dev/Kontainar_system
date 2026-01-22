import { render, screen, act, fireEvent } from '@testing-library/react';
import Context, { useContextElement } from '@/context/Context';
import { cartAPI, wishlistAPI, authAPI } from '@/services/api';
import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock the API services
vi.mock('@/services/api', () => ({
  cartAPI: {
    get: vi.fn(),
    addItem: vi.fn(),
    updateItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
  wishlistAPI: {
    getAll: vi.fn(),
    add: vi.fn(),
    remove: vi.fn(),
  },
  authAPI: {
    getProfile: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('@/data/products', () => ({
  allProducts: [
    { id: 1, title_en: 'Product 1', price: 100 },
    { id: 2, title_en: 'Product 2', price: 200 },
  ],
}));

// Mock openCartModal
vi.mock('@/utlis/openCartModal', () => ({
  openCartModal: vi.fn(),
}));

// Helper component to test context
const TestComponent = () => {
  const { cartProducts, addProductToCart, wishList, addToWishlist, totalPrice, login, user, logout } = useContextElement();
  return (
    <div>
      <div data-testid="cart-count">{cartProducts.length}</div>
      <div data-testid="total-price">{totalPrice}</div>
      <div data-testid="wishlist-count">{wishList.length}</div>
      <div data-testid="user-email">{user?.email}</div>
      <button onClick={() => addProductToCart(1, 1)}>Add Product 1</button>
      <button onClick={() => addToWishlist(1)}>Toggle Wishlist 1</button>
      <button onClick={() => login({ email: 'test@example.com', password: 'password' })}>Login</button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
};

describe('Context Provider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('provides empty cart by default for guests', async () => {
    await act(async () => {
      render(
        <Context>
          <TestComponent />
        </Context>
      );
    });

    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    expect(screen.getByTestId('total-price')).toHaveTextContent('0');
  });

  it('adds product to cart for guests', async () => {
    await act(async () => {
      render(
        <Context>
          <TestComponent />
        </Context>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Add Product 1'));
    });

    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
    expect(localStorage.getItem('cartList')).toContain('1');
  });

  it('toggles wishlist for guests', async () => {
    await act(async () => {
      render(
        <Context>
          <TestComponent />
        </Context>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Toggle Wishlist 1'));
    });

    expect(screen.getByTestId('wishlist-count')).toHaveTextContent('1');
    expect(JSON.parse(localStorage.getItem('wishlist'))).toContain(1);

    await act(async () => {
      fireEvent.click(screen.getByText('Toggle Wishlist 1'));
    });

    expect(screen.getByTestId('wishlist-count')).toHaveTextContent('0');
  });

  it('handles login and sets user state', async () => {
    const mockUser = { email: 'test@example.com', id: 1 };
    authAPI.login.mockResolvedValue({ token: 'fake-token', user: mockUser });
    cartAPI.get.mockResolvedValue({ items: [] });
    wishlistAPI.getAll.mockResolvedValue([]);

    await act(async () => {
      render(
        <Context>
          <TestComponent />
        </Context>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Login'));
    });

    expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com');
  });

  it('syncs local cart to backend after login', async () => {
    const mockUser = { email: 'test@example.com', id: 1 };
    authAPI.login.mockResolvedValue({ token: 'fake-token', user: mockUser });
    cartAPI.get.mockResolvedValue({ items: [] });
    wishlistAPI.getAll.mockResolvedValue([]);

    await act(async () => {
      render(
        <Context>
          <TestComponent />
        </Context>
      );
    });

    // Add item as guest
    await act(async () => {
      fireEvent.click(screen.getByText('Add Product 1'));
    });

    // Login
    await act(async () => {
      fireEvent.click(screen.getByText('Login'));
    });

    expect(cartAPI.addItem).toHaveBeenCalledWith(expect.objectContaining({
      product_id: 1,
      quantity: 1
    }));
  });
});
