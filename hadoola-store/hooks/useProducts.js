import { useState, useEffect } from "react";
import { productAPI } from "@/services/api";

export function useProducts(params = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await productAPI.getAll(params);

        // Handle Laravel pagination response
        if (response.data) {
          setProducts(response.data);
          setPagination({
            current_page: response.current_page,
            last_page: response.last_page,
            per_page: response.per_page,
            total: response.total,
          });
        } else {
          setProducts(response);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to load products. Please check your connection and try again.";
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [JSON.stringify(params)]);

  return { products, loading, error, pagination };
}

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await productAPI.getById(id);
        // Handle Laravel resource wrapping: response may be { data: {...} } or just {...}
        setProduct(response.data || response);
      } catch (err) {
        console.error("Error fetching product:", err);
        const errorMessage =
          err.userMessage ||
          err.message ||
          "Unable to load product details. Please try again later.";
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  return { product, loading, error };
}
