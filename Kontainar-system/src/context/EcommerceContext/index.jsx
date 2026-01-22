import { createContext, useState, useEffect } from 'react';

// Create Context with the specified type
export const ProductContext = createContext({});

// Provider Component
export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [searchProduct, setSearchProduct] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState('All');
  const [selectedGender, setSelectedGender] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartItems, setCartItems] = useState(() => {
    // Check if localStorage is defined (for client-side rendering)
    if (typeof window !== 'undefined') {
      const storedCartItems = localStorage.getItem('cartItems');
      return storedCartItems ? JSON.parse(storedCartItems) : [];
    } else {
      return [];
    }
  });

  const [wishList, setWishList] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedWishList = localStorage.getItem('wishList');
      return storedWishList ? JSON.parse(storedWishList) : [];
    }
    return [];
  });

  // Mock data instead of API calls for now
  useEffect(() => {
    // Mock products data
    const mockProducts = [
      {
        id: 1,
        title: 'Sample Product 1',
        price: 99.99,
        category: 'Electronics',
        created: new Date().toISOString(),
        discount: 10,
        gender: 'Unisex',
        colors: ['Red', 'Blue'],
      },
      {
        id: 2,
        title: 'Sample Product 2',
        price: 149.99,
        category: 'Fashion',
        created: new Date().toISOString(),
        discount: 5,
        gender: 'Women',
        colors: ['Black', 'White'],
      },
    ];

    setProducts(mockProducts);
    setLoading(false);

    // Fetch Wishlist from API if authenticated
    const fetchWishlist = async () => {
      try {
        const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
        if (token) {
          const { getWishlist } = await import('../../services/shopApi');
          const response = await getWishlist();
          if (response && response.wishlist) {
            // Map backend response (Wishlist Items) to Frontend Context format (Products)
            const products = response.wishlist.map((item) => ({
              ...item.product,
              // Ensure IDs match what context expects (product id)
              id: item.product.id,
            }));
            setWishList(products);
            localStorage.setItem('wishList', JSON.stringify(products));
          }
        }
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
      }
    };
    fetchWishlist();
  }, []);

  // UseEffect to update local storage whenever cartItems changes
  useEffect(() => {
    if (cartItems) {
      try {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to save cart items to localStorage:', error);
      }
    }
  }, [cartItems]);

  // UseEffect to initialize cartItems from local storage when the component mounts
  useEffect(() => {
    const storedCartItems = localStorage.getItem('cartItems');
    if (storedCartItems) {
      setCartItems(JSON.parse(storedCartItems));
    }
  }, []);

  // Function to filter products based on search, category, price range, gender, and color
  const filterProducts = (product) => {
    const matchesSearch = product.title.toLowerCase().includes(searchProduct.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || product.category.includes(selectedCategory);
    const withinPriceRange =
      priceRange === 'All' ||
      (priceRange === '0-50' && product.price <= 50) ||
      (priceRange === '50-100' && product.price > 50 && product.price <= 100) ||
      (priceRange === '100-200' && product.price > 100 && product.price <= 200) ||
      (priceRange === '200-99999' && product.price > 200);
    const matchesGender = selectedGender === 'All' || product.gender === selectedGender;
    const matchesColor = selectedColor === 'All' || product.colors.includes(selectedColor);

    return matchesSearch && matchesCategory && withinPriceRange && matchesGender && matchesColor;
  };

  // Function to sort filtered products based on selected sort option
  const sortProducts = (filteredProducts) => {
    switch (sortBy) {
      case 'newest':
        return filteredProducts.sort(
          (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime(),
        );
      case 'priceDesc':
        return filteredProducts.sort((a, b) => b.price - a.price);
      case 'priceAsc':
        return filteredProducts.sort((a, b) => a.price - b.price);
      case 'discount':
        return filteredProducts.sort((a, b) => (b.discount || 0) - (a.discount || 0));
      default:
        return filteredProducts;
    }
  };

  // Function to fetch a product by its ID
  const getProductById = (productId) => {
    const product = products.find((p) => p.id === Number(productId));
    return product;
  };

  // Filter and sort products
  const filteredProducts = products.filter(filterProducts);
  const filteredAndSortedProducts = sortProducts(filteredProducts);

  // Function to handle selecting a category
  const selectCategory = (category) => setSelectedCategory(category);

  // Function to update the sort option
  const updateSortBy = (sortOption) => setSortBy(sortOption);

  // Function to update the price range
  const updatePriceRange = (range) => setPriceRange(range);

  // Function to select a gender
  const selectGender = (gender) => setSelectedGender(gender);

  // Function to select a color
  const selectColor = (color) => setSelectedColor(color);

  // Function to search products based on text input
  const searchProducts = (searchText) => setSearchProduct(searchText);

  // Function to add an item to the cart
  const addToCart = async (productId, options = {}) => {
    try {
      const product = products.find((p) => p.id === productId) || {
        // For detailed products from API
        id: productId,
        name: options.name || `منتج ${productId}`,
        price: options.price || 0,
        compare_price: options.compare_price || 0,
        image: options.image || '/images/placeholder-product.png',
        maxQuantity: options.maxQuantity || 999,
      };

      if (product) {
        // Extract strictly the options that define the variant (color, size, etc.)
        const variantOptions = options.options || {};
        const cartItemKey = `${productId}-${JSON.stringify(variantOptions)}`;

        const existingItem = cartItems.find((item) => {
          const itemKey = `${item.id}-${JSON.stringify(item.options || {})}`;
          return itemKey === cartItemKey;
        });

        if (existingItem) {
          setCartItems(
            cartItems.map((item) => {
              const itemKey = `${item.id}-${JSON.stringify(item.options || {})}`;
              return itemKey === cartItemKey
                ? { ...item, quantity: item.quantity + (options.quantity || 1) }
                : item;
            }),
          );
        } else {
          setCartItems([
            ...cartItems,
            {
              id: product.id,
              name: product.name || options.name,
              price: product.price || options.price,
              image:
                options.image ||
                options.main_image?.url ||
                options.main_image ||
                product.image ||
                product.main_image?.url ||
                product.main_image ||
                '/images/placeholder-product.png',
              quantity: options.quantity || 1,
              options: variantOptions,
              cartItemKey,
              compare_price: product.compare_price || options.compare_price,
              discount: product.discount || options.discount,
            },
          ]);
        }
      }
    } catch (error) {
      console.error('Error adding product to cart:', error);
    }
  };

  // Function to remove an item from the cart
  const removeFromCart = async (id) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  // Function to increment quantity of a product in the cart
  const incrementQuantity = async (id) => {
    setCartItems(
      cartItems.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    );
  };

  // Function to decrement quantity of a product in the cart
  const decrementQuantity = async (id) => {
    setCartItems(
      cartItems
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity - 1) } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Function to delete a product
  const deleteProduct = (productId) => {
    setProducts(products.filter((product) => product.id !== productId));
  };

  // Function to delete all products
  const deleteAllProducts = () => {
    setProducts([]);
  };

  //  Function to update a product
  const updateProduct = (productId, updatedProduct) => {
    setProducts(
      products.map((product) => (product.id === Number(productId) ? updatedProduct : product)),
    );
  };

  const filterReset = () => {
    setSelectedCategory('All');
    setSelectedColor('All');
    setSelectedGender('All');
    setPriceRange('All');
    setSortBy('newest');
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        searchProduct,
        selectedCategory,
        sortBy,
        priceRange,
        selectedGender,
        selectedColor,
        loading,
        error,
        cartItems,
        setProducts,
        setSearchProduct,
        setSelectedCategory,
        setSortBy,
        setPriceRange,
        setSelectedGender,
        setSelectedColor,
        setLoading,
        setCartItems,
        deleteProduct,
        searchProducts,
        updateSortBy,
        updatePriceRange,
        selectCategory,
        selectGender,
        selectColor,
        incrementQuantity,
        decrementQuantity,
        removeFromCart,
        addToCart,
        deleteAllProducts,
        filteredAndSortedProducts,
        filterReset,
        getProductById,
        updateProduct,
        wishList,
        toggleWishlist: (product) => {
          const exists = wishList.find((item) => item.id === product.id);
          let newWishList;
          if (exists) {
            newWishList = wishList.filter((item) => item.id !== product.id);
          } else {
            // Store minimal data for wishlist to save space
            const leanProduct = {
              id: product.id,
              name: product.name?.ar || product.name?.en || product.name || '',
              price: product.price,
              image:
                product.main_image?.url ||
                product.main_image ||
                product.image ||
                '/images/placeholder-product.png',
              discount: product.discount,
              rating: product.rating,
              store_cost_price: product.store_cost_price,
              branch_price: product.branch_price,
              // Add other necessary display fields
            };
            newWishList = [...wishList, leanProduct];
          }
          setWishList(newWishList);
          try {
            localStorage.setItem('wishList', JSON.stringify(newWishList));
          } catch (error) {
            console.error('Failed to save wishlist to localStorage:', error);
          }
        },
        removeFromWishList: (productId) => {
          const newWishList = wishList.filter((item) => item.id !== productId);
          setWishList(newWishList);
          try {
            localStorage.setItem('wishList', JSON.stringify(newWishList));
          } catch (error) {
            console.error('Failed to save wishlist to localStorage:', error);
          }
        },
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
