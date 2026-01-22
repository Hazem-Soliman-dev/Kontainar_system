"use client";
import { ProductCard } from "@/components/shopCards/ProductCard";
import { useProducts } from "@/hooks/useProducts";
import React, { useEffect, useState } from "react";

export default function Products() {
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [page, setPage] = useState(1);
  const {
    products: allproducts,
    loading: productsLoading,
    error,
  } = useProducts({
    per_page: 12,
    page: page,
  });
  const [allProductsList, setAllProductsList] = useState([]);

  useEffect(() => {
    if (allproducts && allproducts.length > 0) {
      if (page === 1) {
        setAllProductsList(allproducts);
      } else {
        setAllProductsList((pre) => [...pre, ...allproducts]);
      }
    }
  }, [allproducts, page]);

  const handleLoad = () => {
    setLoading(true);
    setTimeout(() => {
      setPage((prev) => prev + 1);
      setLoading(false);
      setLoaded(true);
    }, 1000);
  };

  const tabs = ["Best seller", "Sale", "Graphics", "Jeans"];
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [filtered, setFiltered] = useState(allProductsList);

  useEffect(() => {
    setFiltered(
      [...allProductsList].filter(
        (el) => el.filterCategories && el.filterCategories.includes(activeTab)
      )
    );
  }, [activeTab, allProductsList]);
  return (
    <section className="flat-spacing-17">
      <div className="container">
        <div className="flat-animate-tab">
          <ul
            className="widget-tab-3 style-2 d-flex justify-content-center wow fadeInUp"
            data-wow-delay="0s"
            role="tablist"
          >
            {tabs.map((tab, index) => (
              <li
                onClick={() => setActiveTab(tab)}
                className="nav-tab-item"
                role="presentation"
                key={index}
              >
                <a className={activeTab === tab ? "active" : ""}>{tab}</a>
              </li>
            ))}
          </ul>
          <div className="tab-content">
            <div className="tab-pane active show">
              {productsLoading && page === 1 && (
                <div className="text-center py-5">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading products...</span>
                  </div>
                  <p className="mt-3">Loading products...</p>
                </div>
              )}
              {error && !productsLoading && (
                <div className="alert alert-warning" role="alert">
                  <strong>Unable to load products:</strong> {error}
                </div>
              )}
              {!productsLoading && !error && filtered.length === 0 && (
                <div className="text-center py-5">
                  <p className="text-muted">
                    No products found in this category.
                  </p>
                </div>
              )}
              {!productsLoading && !error && filtered.length > 0 && (
                <>
                  <div className="grid-layout " data-grid="grid-4">
                    {filtered.map((product, index) => (
                      <ProductCard key={index} product={product} />
                    ))}
                  </div>
                  {!loaded && (
                    <div className="tf-pagination-wrap view-more-button text-center">
                      <button
                        className={`tf-btn-loading tf-loading-default style-2 btn-loadmore ${
                          loading ? "loading" : ""
                        } `}
                        onClick={() => handleLoad()}
                        disabled={loading || productsLoading}
                      >
                        <span className="text">
                          {loading || productsLoading
                            ? "Loading..."
                            : "Load more"}
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
