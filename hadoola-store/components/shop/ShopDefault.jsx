"use client";
import { layouts } from "@/data/shop";
import ProductGrid from "./ProductGrid";
import { useState, useEffect } from "react";
import Pagination from "../common/Pagination";
import ShopFilter from "./ShopFilter";
import Sorting from "./Sorting";
import { useClientTranslation } from "@/utlis/useClientTranslation";

import { useProducts } from "@/hooks/useProducts";

export default function ShopDefault() {
  const { t } = useClientTranslation();
  const [gridItems, setGridItems] = useState(4);
  const {
    products: allProducts,
    loading,
    error,
  } = useProducts({ per_page: 100 }); // Fetch all for client-side filtering
  const [products, setProducts] = useState([]);
  const [finalSorted, setFinalSorted] = useState([]);

  // Initialize filtered products with all products when loaded
  useEffect(() => {
    if (allProducts.length > 0) {
      setProducts(allProducts);
    }
  }, [allProducts]);
  return (
    <>
      <section className="flat-spacing-2">
        <div className="container">
          <div className="tf-shop-control grid-3 align-items-center">
            <div className="tf-control-filter">
              <a
                href="#filterShop"
                data-bs-toggle="offcanvas"
                aria-controls="offcanvasLeft"
                className="tf-btn-filter"
              >
                <span className="icon icon-filter" />
                <span className="text">{t("shop.filter")}</span>
              </a>
            </div>
            <ul className="tf-control-layout d-flex justify-content-center">
              {layouts.map((layout, index) => (
                <li
                  key={index}
                  className={`tf-view-layout-switch ${layout.className} ${
                    gridItems == layout.dataValueGrid ? "active" : ""
                  }`}
                  onClick={() => setGridItems(layout.dataValueGrid)}
                >
                  <div className="item">
                    <span className={`icon ${layout.iconClass}`} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="tf-control-sorting d-flex justify-content-end">
              <div className="tf-dropdown-sort" data-bs-toggle="dropdown">
                <Sorting setFinalSorted={setFinalSorted} products={products} />
              </div>
            </div>
          </div>
          <div className="wrapper-control-shop">
            <div className="meta-filter-shop" />
            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading products...</span>
                </div>
                <p className="mt-3">Loading products...</p>
              </div>
            )}
            {error && !loading && (
              <div className="alert alert-warning" role="alert">
                <strong>Unable to load products:</strong> {error}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning ms-3"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </button>
              </div>
            )}
            {!loading && !error && finalSorted.length === 0 && (
              <div className="text-center py-5">
                <p className="text-muted">
                  No products found. Please try adjusting your filters.
                </p>
              </div>
            )}
            {!loading && !error && finalSorted.length > 0 && (
              <>
                <ProductGrid allproducts={finalSorted} gridItems={gridItems} />
                {/* pagination */}
                <ul className="tf-pagination-wrap tf-pagination-list tf-pagination-btn">
                  <Pagination />
                </ul>
              </>
            )}
          </div>
        </div>
      </section>
      <ShopFilter setProducts={setProducts} products={allProducts} />
    </>
  );
}
