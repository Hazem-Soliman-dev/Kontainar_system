"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import { useCategories } from "@/hooks/useCategories";

export default function Categories() {
  const { t, i18n } = useClientTranslation();
  const { categories, loading } = useCategories();

  if (loading) return null;

  return (
    <section className="flat-spacing-20">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="tf-categories-wrap">
              <div className="tf-categories-container">
                {categories.map((item) => (
                  <div
                    key={item.id}
                    className="collection-item-circle hover-img position-relative"
                  >
                    <Link
                      href={`/shop?category=${item.slug}`}
                      className="collection-image img-style"
                    >
                      <Image
                        className="lazyload"
                        data-src={item.image || "/images/collections/default.jpg"}
                        alt={item.name_en || item.name || "Category"}
                        src={item.image || "/images/collections/default.jpg"}
                        width={363}
                        height={363}
                      />
                    </Link>
                    <div className="collection-content text-center">
                      <Link
                        href={`/shop?category=${item.slug}`}
                        className="link title fw-6"
                      >
                        {i18n.language === "ar" ? item.name_ar : item.name_en}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              <div className="tf-shopall-wrap">
                <div className="collection-item-circle tf-shopall">
                  <Link
                    href={`/shop-default`}
                    className="collection-image img-style tf-shopall-icon"
                  >
                    <i className="icon icon-arrow1-top-left" />
                  </Link>
                  <div className="collection-content text-center">
                    <Link href={`/shop-default`} className="link title fw-6">
                      {t("categories.shop_all")}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
