import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard } from '@/components/shopCards/ProductCard';
import { useContextElement } from '@/context/Context';
import { vi, describe, it, expect } from 'vitest';

// Mock the context
vi.mock('@/context/Context', () => ({
  useContextElement: vi.fn(),
}));

describe('ProductCard', () => {
  const mockProduct = {
    id: 1,
    title_en: 'Test Product',
    title_ar: 'منتج تجريبي',
    price: 99.99,
    imgSrc: '/test-image.jpg',
    imgHoverSrc: '/test-hover.jpg',
    soldOut: false,
  };

  const mockContext = {
    setQuickAddItem: vi.fn(),
    addToWishlist: vi.fn(),
    isAddedtoWishlist: vi.fn(() => false),
    addToCompareItem: vi.fn(),
    isAddedtoCompareItem: vi.fn(() => false),
    setQuickViewItem: vi.fn(),
  };

  it('renders product details correctly', () => {
    useContextElement.mockReturnValue(mockContext);

    render(<ProductCard product={mockProduct} />);

    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('$', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('99.99', { exact: false })).toBeInTheDocument();
    
    const images = screen.getAllByAltText('image-product');
    expect(images.length).toBeGreaterThanOrEqual(1);
    expect(images[0]).toHaveAttribute('data-src', '/test-image.jpg');
  });

  it('calls addToWishlist when wishlist button is clicked', () => {
    useContextElement.mockReturnValue(mockContext);

    render(<ProductCard product={mockProduct} />);

    const wishlistBtn = screen.getByText('product_card.add_to_wishlist').closest('a');
    fireEvent.click(wishlistBtn);

    expect(mockContext.addToWishlist).toHaveBeenCalledWith(mockProduct.id);
  });

  it('renders sold out state', () => {
    useContextElement.mockReturnValue(mockContext);
    const soldOutProduct = { ...mockProduct, soldOut: true };

    render(<ProductCard product={soldOutProduct} />);

    expect(screen.getByText('product_card.sold_out')).toBeInTheDocument();
  });
});
