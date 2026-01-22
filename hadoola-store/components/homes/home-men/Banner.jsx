"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useClientTranslation } from "@/utlis/useClientTranslation";

export default function Banner() {
  const { t } = useClientTranslation();

  return (
    <section className="banner-collection-men-wrap">
      <Link href={`/shop-collection-sub`} className="img-wrap">
        <Image
          className="lazyload"
          data-src="/images/slider/men_hero1.jpg"
          alt="fashion-slideshow"
          src="/images/slider/men_hero1.jpg"
          width={2000}
          height={817}
        />
      </Link>
      <div className="box-content">
        <div className="container">
          <Link href={`/shop-collection-sub`} className="card-box">
            <h3 className="subheading">{t("home_men.banner.subheading")}</h3>
            <h3 className="heading">{t("home_men.banner.heading")}</h3>
            <p className="text">{t("home_men.banner.description")}</p>
            <div className="wow fadeInUp" data-wow-delay="0s">
              <button className="tf-btn style-2 btn-fill rounded-full animate-hover-btn">
                <span>{t("home_men.banner.shop_collection")}</span>
              </button>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
