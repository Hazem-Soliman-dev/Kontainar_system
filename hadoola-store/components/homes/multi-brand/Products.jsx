"use client";

import { ProductCard } from "@/components/shopCards/ProductCard";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { useClientTranslation } from "@/utlis/useClientTranslation";
import { useProducts } from "@/hooks/useProducts";

export default function Products() {
  const { t } = useClientTranslation();
  const { products, loading } = useProducts();

  if (loading) {
    return (
      <section className="flat-spacing-15 pb_0">
        <div className="container">
          <div className="text-center">Loading products...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="flat-spacing-15 pb_0">
      <div className="container">
        <div className="flat-title wow fadeInUp" data-wow-delay="0s">
          <span className="title">{t("products.title")}</span>
          <p className="sub-title">{t("products.subtitle")}</p>
        </div>
        <div className="hover-sw-nav hover-sw-3">
          <Swiper
            dir="ltr"
            className="swiper tf-sw-product-sell wrap-sw-over"
            slidesPerView={4}
            spaceBetween={30}
            breakpoints={{
              1024: {
                slidesPerView: 4,
              },
              640: {
                slidesPerView: 3,
              },
              0: {
                slidesPerView: 2,
                spaceBetween: 15,
              },
            }}
            modules={[Navigation]}
            navigation={{
              prevEl: ".snbp301",
              nextEl: ".snbn301",
            }}
          >
            {products.map((product, i) => (
              <SwiperSlide key={product.id || i} className="swiper-slide">
                <ProductCard product={product} />
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="nav-sw nav-next-slider nav-next-product box-icon w_46 round snbp301">
            <span className="icon icon-arrow-left" />
          </div>
          <div className="nav-sw nav-prev-slider nav-prev-product box-icon w_46 round snbn301">
            <span className="icon icon-arrow-right" />
          </div>
        </div>
      </div>
    </section>
  );
}
