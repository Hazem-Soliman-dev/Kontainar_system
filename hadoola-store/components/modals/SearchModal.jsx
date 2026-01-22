"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { tfLoopItems } from "@/data/products";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function SearchModal() {
  const { t } = useClientTranslation();
  return (
    <div className="offcanvas offcanvas-end canvas-search" id="canvasSearch">
      <div className="canvas-wrapper">
        <header className="tf-search-head">
          <div className="title fw-5">
            {t("modal.search.title")}
            <div className="close">
              <span
                className="icon-close icon-close-popup"
                data-bs-dismiss="offcanvas"
                aria-label="Close"
              />
            </div>
          </div>
          <div className="tf-search-sticky">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="tf-mini-search-frm"
            >
              <fieldset className="text">
                <input
                  type="text"
                  placeholder={t("modal.search.placeholder")}
                  className=""
                  name="text"
                  tabIndex={0}
                  defaultValue=""
                  aria-required="true"
                  required
                />
              </fieldset>
              <button className="" type="submit">
                <i className="icon-search" />
              </button>
            </form>
          </div>
        </header>
        <div className="canvas-body p-0">
          <div className="tf-search-content">
            <div className="tf-cart-hide-has-results">
              <div className="tf-col-quicklink">
                <div className="tf-search-content-title fw-5">
                  {t("modal.search.quick_link")}
                </div>
                <ul className="tf-quicklink-list">
                  <li className="tf-quicklink-item">
                    <Link href={`/shop-default`} className="">
                      {t("modal.search.quick_links.fashion")}
                    </Link>
                  </li>
                  <li className="tf-quicklink-item">
                    <Link href={`/shop-default`} className="">
                      {t("modal.search.quick_links.men")}
                    </Link>
                  </li>
                  <li className="tf-quicklink-item">
                    <Link href={`/shop-default`} className="">
                      {t("modal.search.quick_links.women")}
                    </Link>
                  </li>
                  <li className="tf-quicklink-item">
                    <Link href={`/shop-default`} className="">
                      {t("modal.search.quick_links.accessories")}
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="tf-col-content">
                <div className="tf-search-content-title fw-5">
                  {t("modal.search.need_inspiration")}
                </div>
                <div className="tf-search-hidden-inner">
                  {tfLoopItems.map((product, index) => (
                    <div className="tf-loop-item" key={index}>
                      <div className="image">
                        <Link href={`/product-detail/${product.id}`}>
                          <Image
                            alt={product.imgAlt || "product"}
                            src={
                              product.imgSrc || "/images/products/default.jpg"
                            }
                            width={product.imgWidth || 720}
                            height={product.imgHeight || 1005}
                          />
                        </Link>
                      </div>
                      <div className="content">
                        <Link href={`/product-detail/${product.id}`}>
                          {product.title}
                        </Link>
                        <div className="tf-product-info-price">
                          {product.isOnSale ? (
                            <>
                              <div className="compare-at-price">
                                $
                                {product.compareAtPrice
                                  ? Number(product.compareAtPrice).toFixed(2)
                                  : "0.00"}
                              </div>
                              <div className="price-on-sale fw-6">
                                $
                                {product.salePrice
                                  ? Number(product.salePrice).toFixed(2)
                                  : "0.00"}
                              </div>
                            </>
                          ) : (
                            <div className="price fw-6">
                              $
                              {product.price
                                ? Number(product.price).toFixed(2)
                                : "0.00"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
