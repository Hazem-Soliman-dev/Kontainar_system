"use client";
import { allProducts } from "@/data/products";
import { openCartModal } from "@/utlis/openCartModal";
import { cartAPI, wishlistAPI, authAPI } from "@/services/api";
import React, { useEffect, useCallback } from "react";
import { useContext, useState } from "react";

const dataContext = React.createContext();

export const useContextElement = () => {
  return useContext(dataContext);
};

export default function Context({ children }) {
  // Authentication state
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Cart state
  const [cartProducts, setCartProducts] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState(null);
  const [totalPrice, setTotalPrice] = useState(0);

  // Wishlist state
  const [wishList, setWishList] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState(null);

  // Other state
  const [compareItem, setCompareItem] = useState([1, 2, 3]);
  const [quickViewItem, setQuickViewItem] = useState(allProducts[0]);
  const [quickAddItem, setQuickAddItem] = useState(1);

  // Calculate total price
  useEffect(() => {
    const subtotal = cartProducts.reduce((accumulator, product) => {
      return accumulator + product.quantity * product.price;
    }, 0);
    setTotalPrice(subtotal);
  }, [cartProducts]);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("auth_token");
      if (storedToken) {
        setToken(storedToken);
        try {
          const response = await authAPI.getProfile();
          setUser(response.data || response.user || response);
        } catch (err) {
          console.error("Failed to fetch profile:", err);
          // Token invalid, clear it
          localStorage.removeItem("auth_token");
          setToken(null);
        }
      }
      setAuthLoading(false);
    };
    initAuth();
  }, []);

  // Load cart and wishlist based on auth state
  useEffect(() => {
    if (authLoading) return;

    if (user && token) {
      // User is authenticated, load from backend
      fetchUserCart();
      fetchUserWishlist();
    } else {
      // Guest user, load from localStorage
      loadLocalCart();
      loadLocalWishlist();
    }
  }, [user, token, authLoading]);

  // ============ Cart Functions ============

  const loadLocalCart = () => {
    const items = JSON.parse(localStorage.getItem("cartList") || "[]");
    setCartProducts(items);
  };

  const saveLocalCart = (items) => {
    localStorage.setItem("cartList", JSON.stringify(items));
  };

  const fetchUserCart = async () => {
    try {
      setCartLoading(true);
      setCartError(null);
      const response = await cartAPI.get();
      // Transform backend cart to frontend format
      const items = response.data?.items || response.items || [];
      const transformedItems = items.map((item) => {
        const baseItem = {
          id: item.product_id || item.product?.id,
          cartItemId: item.id,
          title: item.product?.title_en || item.product?.title,
          price: parseFloat(item.price),
          quantity: item.quantity,
          variant: item.variant,
          ...item.product,
        };
        // Ensure imgSrc is set even if product doesn't have it
        baseItem.imgSrc =
          item.product?.img_src ||
          item.product?.imgSrc ||
          "/images/products/default.jpg";
        return baseItem;
      });
      setCartProducts(transformedItems);
    } catch (err) {
      const errorMessage =
        err.userMessage ||
        err.message ||
        "Unable to load your cart. Please try again later.";
      setCartError(errorMessage);
      console.error("Failed to fetch cart:", err);
    } finally {
      setCartLoading(false);
    }
  };

  const syncCartToBackend = async (localCart, authToken, authUser) => {
    const activeToken = authToken || token;
    const activeUser = authUser || user;
    if (!activeUser || !activeToken) return;

    try {
      setCartError(null);
      // Add each local cart item to backend
      for (const item of localCart) {
        try {
          await cartAPI.addItem({
            product_id: item.id,
            quantity: item.quantity,
            product_variant_id: item.variant?.id || null,
          });
        } catch (err) {
          // Log individual item sync failures but continue
          console.warn(
            `Failed to sync cart item ${item.id}:`,
            err.userMessage || err.message
          );
        }
      }
      // Clear local storage after sync
      localStorage.removeItem("cartList");
      // Fetch updated cart
      await fetchUserCart();
    } catch (err) {
      const errorMessage =
        err.userMessage ||
        err.message ||
        "Unable to sync your cart. Some items may not have been added.";
      setCartError(errorMessage);
      console.error("Failed to sync cart:", err);
    }
  };

  const addProductToCart = async (id, qty = 1) => {
    const quantity = qty || 1;

    if (user && token) {
      // Add to backend
      try {
        setCartLoading(true);
        setCartError(null);
        await cartAPI.addItem({
          product_id: id,
          quantity: quantity,
        });
        await fetchUserCart();
        await openCartModal();
        return { success: true };
      } catch (err) {
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to add item to cart. Please try again.";
        setCartError(errorMessage);
        console.error("Failed to add to cart:", err);
        return { success: false, error: errorMessage };
      } finally {
        setCartLoading(false);
      }
    } else {
      // Add to localStorage (guest)
      try {
        if (!cartProducts.find((elm) => elm.id == id)) {
          const product = allProducts.find((elm) => elm.id == id);
          if (product) {
            const item = { ...product, quantity };
            const newCart = [...cartProducts, item];
            setCartProducts(newCart);
            saveLocalCart(newCart);
            await openCartModal();
            return { success: true };
          } else {
            setCartError("Product not found. Please try again.");
            return { success: false, error: "Product not found." };
          }
        } else {
          return { success: true, message: "Item already in cart" };
        }
      } catch (err) {
        setCartError("Unable to add item to cart. Please try again.");
        return { success: false, error: "Unable to add item to cart." };
      }
    }
  };

  const updateQuantity = async (id, qty) => {
    if (qty < 1) return;

    if (user && token) {
      // Update backend
      try {
        setCartError(null);
        const cartItem = cartProducts.find((elm) => elm.id == id);
        if (cartItem?.cartItemId) {
          await cartAPI.updateItem(cartItem.cartItemId, qty);
          await fetchUserCart();
          return { success: true };
        } else {
          setCartError("Cart item not found. Please refresh and try again.");
          return { success: false, error: "Cart item not found." };
        }
      } catch (err) {
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to update quantity. Please try again.";
        setCartError(errorMessage);
        console.error("Failed to update quantity:", err);
        return { success: false, error: errorMessage };
      }
    } else {
      // Update localStorage
      try {
        const item = cartProducts.find((elm) => elm.id == id);
        if (item) {
          const items = [...cartProducts];
          const itemIndex = items.indexOf(item);
          item.quantity = qty;
          items[itemIndex] = item;
          setCartProducts(items);
          saveLocalCart(items);
          return { success: true };
        } else {
          return addProductToCart(id, qty);
        }
      } catch (err) {
        setCartError("Unable to update quantity. Please try again.");
        return { success: false, error: "Unable to update quantity." };
      }
    }
  };

  const removeFromCart = async (id) => {
    if (user && token) {
      // Remove from backend
      try {
        setCartError(null);
        const cartItem = cartProducts.find((elm) => elm.id == id);
        if (cartItem?.cartItemId) {
          await cartAPI.removeItem(cartItem.cartItemId);
          await fetchUserCart();
          return { success: true };
        } else {
          setCartError("Cart item not found.");
          return { success: false, error: "Cart item not found." };
        }
      } catch (err) {
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to remove item from cart. Please try again.";
        setCartError(errorMessage);
        console.error("Failed to remove from cart:", err);
        return { success: false, error: errorMessage };
      }
    } else {
      // Remove from localStorage
      try {
        const newCart = cartProducts.filter((elm) => elm.id != id);
        setCartProducts(newCart);
        saveLocalCart(newCart);
        return { success: true };
      } catch (err) {
        setCartError("Unable to remove item from cart. Please try again.");
        return { success: false, error: "Unable to remove item." };
      }
    }
  };

  const clearCart = async () => {
    if (user && token) {
      try {
        setCartError(null);
        await cartAPI.clear();
        setCartProducts([]);
        return { success: true };
      } catch (err) {
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to clear your cart. Please try again.";
        setCartError(errorMessage);
        console.error("Failed to clear cart:", err);
        return { success: false, error: errorMessage };
      }
    } else {
      try {
        setCartProducts([]);
        saveLocalCart([]);
        return { success: true };
      } catch (err) {
        setCartError("Unable to clear your cart. Please try again.");
        return { success: false, error: "Unable to clear cart." };
      }
    }
  };

  const isAddedToCartProducts = (id) => {
    return cartProducts.some((elm) => elm.id == id);
  };

  // ============ Wishlist Functions ============

  const loadLocalWishlist = () => {
    const items = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setWishList(items);
  };

  const saveLocalWishlist = (items) => {
    localStorage.setItem("wishlist", JSON.stringify(items));
  };

  const fetchUserWishlist = async () => {
    try {
      setWishlistLoading(true);
      setWishlistError(null);
      const response = await wishlistAPI.getAll();
      const items = response.data || response;
      // Extract product IDs
      const wishlistIds = items.map((item) => item.product_id || item.id);
      setWishList(wishlistIds);
    } catch (err) {
      const errorMessage =
        err.userMessage ||
        err.message ||
        "Unable to load your wishlist. Please try again later.";
      setWishlistError(errorMessage);
      console.error("Failed to fetch wishlist:", err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const addToWishlist = async (id) => {
    if (user && token) {
      // Add to backend
      try {
        setWishlistError(null);
        if (!wishList.includes(id)) {
          await wishlistAPI.add(id);
          setWishList((pre) => [...pre, id]);
          return { success: true, added: true };
        } else {
          await wishlistAPI.remove(id);
          setWishList((pre) => pre.filter((elm) => elm != id));
          return { success: true, added: false };
        }
      } catch (err) {
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to update wishlist. Please try again.";
        setWishlistError(errorMessage);
        console.error("Failed to update wishlist:", err);
        return { success: false, error: errorMessage };
      }
    } else {
      // Toggle in localStorage
      try {
        let newWishlist;
        const wasInWishlist = wishList.includes(id);
        if (!wasInWishlist) {
          newWishlist = [...wishList, id];
        } else {
          newWishlist = wishList.filter((elm) => elm != id);
        }
        setWishList(newWishlist);
        saveLocalWishlist(newWishlist);
        return { success: true, added: !wasInWishlist };
      } catch (err) {
        setWishlistError("Unable to update wishlist. Please try again.");
        return { success: false, error: "Unable to update wishlist." };
      }
    }
  };

  const removeFromWishlist = async (id) => {
    if (user && token) {
      try {
        setWishlistError(null);
        await wishlistAPI.remove(id);
        setWishList((pre) => pre.filter((elm) => elm != id));
        return { success: true };
      } catch (err) {
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to remove from wishlist. Please try again.";
        setWishlistError(errorMessage);
        console.error("Failed to remove from wishlist:", err);
        return { success: false, error: errorMessage };
      }
    } else {
      try {
        const newWishlist = wishList.filter((elm) => elm != id);
        setWishList(newWishlist);
        saveLocalWishlist(newWishlist);
        return { success: true };
      } catch (err) {
        setWishlistError("Unable to remove from wishlist. Please try again.");
        return { success: false, error: "Unable to remove from wishlist." };
      }
    }
  };

  const isAddedtoWishlist = (id) => {
    return wishList.includes(id);
  };

  // ============ Authentication Functions ============

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      const authToken = response.token;
      const userData = response.user || response.data;

      setToken(authToken);
      setUser(userData);

      // Sync local cart to backend
      const localCart = JSON.parse(localStorage.getItem("cartList") || "[]");
      if (localCart.length > 0) {
        await syncCartToBackend(localCart, authToken, userData);
      }

      return { success: true, user: userData };
    } catch (err) {
      console.error("Login error:", err);

      // Handle validation errors
      if (err.response?.status === 422) {
        const errors = err.response?.data?.errors;
        if (errors) {
          // Get first error message from validation errors
          const firstError = Object.values(errors)[0];
          const errorMessage = Array.isArray(firstError)
            ? firstError[0]
            : firstError;
          return {
            success: false,
            error:
              errorMessage ||
              err.response?.data?.message ||
              "Validation failed",
          };
        }
      }

      return {
        success: false,
        error:
          err.userMessage ||
          err.response?.data?.message ||
          err.message ||
          "Unable to log you in. Please check your credentials and try again.",
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      const authToken = response.token;
      const user = response.user || response.data;

      setToken(authToken);
      setUser(user);

      // Sync local cart to backend
      const localCart = JSON.parse(localStorage.getItem("cartList") || "[]");
      if (localCart.length > 0) {
        await syncCartToBackend(localCart);
      }

      return { success: true, user };
    } catch (err) {
      console.error("Registration error:", err);
      return {
        success: false,
        error:
          err.userMessage ||
          err.response?.data?.message ||
          err.message ||
          "Unable to create your account. Please try again later.",
      };
    }
  };

  const logout = useCallback(async () => {
    try {
      if (token) {
        await authAPI.logout();
      }
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setToken(null);
      setUser(null);
      setCartProducts([]);
      setWishList([]);
      localStorage.removeItem("auth_token");
      // Load guest cart/wishlist
      loadLocalCart();
      loadLocalWishlist();
    }
  }, [token]);

  // ============ Compare Functions ============

  const addToCompareItem = (id) => {
    if (!compareItem.includes(id)) {
      setCompareItem((pre) => [...pre, id]);
    }
  };

  const removeFromCompareItem = (id) => {
    if (compareItem.includes(id)) {
      setCompareItem((pre) => [...pre.filter((elm) => elm != id)]);
    }
  };

  const isAddedtoCompareItem = (id) => {
    return compareItem.includes(id);
  };

  const contextElement = {
    // Auth
    user,
    token,
    authLoading,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,

    // Cart
    cartProducts,
    setCartProducts,
    totalPrice,
    cartLoading,
    cartError,
    setCartError,
    addProductToCart,
    isAddedToCartProducts,
    updateQuantity,
    removeFromCart,
    clearCart,

    // Wishlist
    wishList,
    wishlistLoading,
    wishlistError,
    setWishlistError,
    addToWishlist,
    removeFromWishlist,
    isAddedtoWishlist,

    // Compare
    compareItem,
    setCompareItem,
    addToCompareItem,
    removeFromCompareItem,
    isAddedtoCompareItem,

    // Quick view
    quickViewItem,
    setQuickViewItem,
    quickAddItem,
    setQuickAddItem,
  };

  return (
    <dataContext.Provider value={contextElement}>
      {children}
    </dataContext.Provider>
  );
}
