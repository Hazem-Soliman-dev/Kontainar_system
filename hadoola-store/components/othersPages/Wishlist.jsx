"use client";
import { wishlistAPI } from "@/services/api";
import { useContextElement } from "@/context/Context";
import { allProducts } from "@/data/products";
import { useEffect, useState } from "react";
import { ProductCardWishlist } from "../shopCards/ProductCardWishlist";
import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function Wishlist({ isDashboard = false }) {
  const { wishList, isAuthenticated } = useContextElement();
  const { t } = useTranslation();
  const [wishListItems, setWishListItems] = useState([]);
  const [backendWishlist, setBackendWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch wishlist from backend when authenticated
  useEffect(() => {
    const fetchBackendWishlist = async () => {
      if (isAuthenticated) {
        setLoading(true);
        setError("");
        try {
          const response = await wishlistAPI.getAll();
          let products = [];

          // Handle different response formats
          if (Array.isArray(response)) {
            products = response;
          } else if (response && Array.isArray(response.data)) {
            products = response.data;
          } else if (response && Array.isArray(response.products)) {
            products = response.products;
          } else {
            products = [];
            if (process.env.NODE_ENV === "development") {
              console.warn("Wishlist response format:", response);
            }
          }

          setBackendWishlist(products);
          setError(""); // Clear any previous errors
        } catch (err) {
          console.error("Failed to fetch wishlist:", err);
          const errorMessage =
            err.userMessage ||
            err.message ||
            "Failed to load wishlist from server. Please try again later.";
          setError(errorMessage);
          setBackendWishlist([]);
        } finally {
          setLoading(false);
        }
      } else {
        // Not authenticated, clear backend wishlist
        setBackendWishlist([]);
        setLoading(false);
      }
    };

    fetchBackendWishlist();
  }, [isAuthenticated]);

  // Merge wishlist sources: prioritize backend if authenticated, otherwise use context
  useEffect(() => {
    let mergedItems = [];

    if (isAuthenticated && backendWishlist.length > 0) {
      // Use backend wishlist (full product objects from ProductResource)
      mergedItems = backendWishlist.map((product) => {
        return {
          ...product,
          id: product.id,
          title: product.title || product.title_en,
          title_en: product.title_en,
          title_ar: product.title_ar,
          price: product.price ? parseFloat(product.price) : 0,
          oldPrice: product.oldPrice ? parseFloat(product.oldPrice) : null,
          imgSrc: product.imgSrc || "/images/products/default.jpg",
          imgHoverSrc:
            product.imgHoverSrc ||
            product.imgSrc ||
            "/images/products/default.jpg",
        };
      });
    } else if (wishList && wishList.length > 0) {
      // Fallback to context wishlist (filter from allProducts)
      mergedItems = [...allProducts].filter((el) => wishList.includes(el.id));
    }

    setWishListItems(mergedItems);
  }, [wishList, backendWishlist, isAuthenticated]);

  const content = (
    <>
      {error && (
        <div className="alert alert-warning mb-4" role="alert">
          {error}
          <button
            type="button"
            className="btn-close ms-2"
            onClick={() => setError("")}
            aria-label="Close"
          />
        </div>
      )}
      {loading ? (
        <div className="text-center mt-5">Loading wishlist...</div>
      ) : (
        <>
          <div className="grid-layout wrapper-shop" data-grid={isDashboard ? "grid-3" : "grid-4"}>
            {wishListItems.map((elm, i) => (
              <ProductCardWishlist key={elm.id || i} product={elm} />
            ))}
          </div>
          {!wishListItems.length && (
            <>
              <div
                className="row align-items-center w-100"
                style={{ rowGap: "20px" }}
              >
                <div className="col-lg-3 col-md-6 fs-18">
                  {isDashboard ? "Your wishlist is empty" : t("pages.wishlist.empty")}
                </div>
                <div className="col-lg-3 col-md-6">
                  <Link
                    href={`/shop-default`}
                    className="tf-btn btn-fill animate-hover-btn radius-3 w-100 justify-content-center"
                  >
                    {isDashboard ? "Explore Products!" : t("pages.wishlist.explore_products")}
                  </Link>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </>
  );

  if (isDashboard) {
    return (
      <div className="my-account-content account-wishlist">
        {content}
      </div>
    );
  }

  return (
    <section className="flat-spacing-2">
      <div className="container">
        {content}
      </div>
    </section>
  );
}
